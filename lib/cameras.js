'use strict';

/**
 * Cameras from the instance configuration (camera1..4) as `camera.*` entities with a
 * server side snapshot proxy. The browser only sees /api/camera_proxy/<entity_id>:
 * URL and credentials never leave the adapter, and only configured cameras are fetched.
 */
const http = require('node:http');
const https = require('node:https');
const { createHash, randomBytes } = require('node:crypto');
const { slug } = require('./entities');
const { requestUrlOf } = require('./url');
const { startVideo, rtspFromSnapshot, withLogin } = require('./video');

const TIMEOUT = 10000;
const MAX_BYTES = 10 * 1024 * 1024;
// short enough for the live stream, still shares one picture between several viewers
const CACHE_MS = 150;
// cameras (Hikvision) lock the address after a few wrong logins
const PAUSE_MS = 5 * 60_000;
const MAX_PAUSE_MS = 60 * 60_000;
// after a failed video the live view shows snapshots for this long before trying again
const VIDEO_RETRY_MS = 60_000;

class LoginError extends Error {}

function parseChallenge(header) {
	const params = {};
	for (const m of String(header).matchAll(/(\w+)=(?:"([^"]*)"|([^\s,]+))/g)) params[m[1].toLowerCase()] = m[2] ?? m[3];
	return params;
}

/** Authorization header for a 401 answer (Digest preferred, else Basic) */
function authorization(challenge, url, user, password, cnonce = randomBytes(8).toString('hex')) {
	const header = [].concat(challenge || []);
	const digest = header.find((h) => /^\s*digest/i.test(h));
	if (!digest) {
		return header.some((h) => /basic/i.test(h))
			? `Basic ${Buffer.from(`${user}:${password}`).toString('base64')}`
			: undefined;
	}
	const p = parseChallenge(digest);
	const algorithm = String(p.algorithm || 'MD5').toUpperCase();
	const hashName = algorithm.startsWith('SHA-256') ? 'sha256' : 'md5';
	const h = (text) => createHash(hashName).update(text).digest('hex');
	const uri = url.pathname + url.search;
	const qop = String(p.qop || '').split(',').map((q) => q.trim()).includes('auth') ? 'auth' : undefined;
	const nc = '00000001';
	let ha1 = h(`${user}:${p.realm}:${password}`);
	if (algorithm.endsWith('-SESS')) ha1 = h(`${ha1}:${p.nonce}:${cnonce}`);
	const ha2 = h(`GET:${uri}`);
	const response = qop ? h(`${ha1}:${p.nonce}:${nc}:${cnonce}:${qop}:${ha2}`) : h(`${ha1}:${p.nonce}:${ha2}`);
	let out = `Digest username="${user}", realm="${p.realm}", nonce="${p.nonce}", uri="${uri}", algorithm=${algorithm}, response="${response}"`;
	if (qop) out += `, qop=${qop}, nc=${nc}, cnonce="${cnonce}"`;
	if (p.opaque) out += `, opaque="${p.opaque}"`;
	return out;
}

/** Reolink has no Basic/Digest login: the snapshot call takes user and password as parameters */
function requestUrl(camera) {
	if (!camera.user || !/\/cgi-bin\/api\.cgi$/.test(camera.url.pathname)) return camera.url;
	const url = new URL(camera.url);
	// Reolink does not decode percent escapes of ! * ' ( ): write them literally, as a browser link does.
	// (URLSearchParams would turn "!" into "%21" and the camera then refuses the password.)
	url.searchParams.delete('user');
	url.searchParams.delete('password');
	const rs = url.searchParams.get('rs') || randomBytes(8).toString('hex');
	url.searchParams.delete('rs');
	const own = `user=${encodeURIComponent(camera.user)}&password=${encodeURIComponent(camera.password)}&rs=${encodeURIComponent(rs)}`;
	url.search = url.search ? `${url.search}&${own}` : `?${own}`;
	return url;
}

function get(camera, headers = {}) {
	return new Promise((resolve, reject) => {
		const url = requestUrl(camera);
		const lib = url.protocol === 'https:' ? https : http;
		const options = { headers, signal: AbortSignal.timeout(TIMEOUT) };
		// self-signed certificates only for a camera that explicitly allows it
		if (url.protocol === 'https:' && camera.insecure) options.rejectUnauthorized = false;
		const req = lib.get(url, options, (res) => {
			const chunks = [];
			let size = 0;
			res.on('data', (chunk) => {
				size += chunk.length;
				if (size > MAX_BYTES) req.destroy(new Error('image too large'));
				else chunks.push(chunk);
			});
			res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
			res.on('error', reject);
		});
		req.on('error', reject);
	});
}

/** image type from the first bytes (JPEG, PNG, GIF), undefined for anything else */
function sniffImage(body) {
	if (!body || body.length < 4) return undefined;
	if (body[0] === 0xff && body[1] === 0xd8 && body[2] === 0xff) return 'image/jpeg';
	if (body[0] === 0x89 && body[1] === 0x50 && body[2] === 0x4e && body[3] === 0x47) return 'image/png';
	if (body.subarray(0, 3).toString() === 'GIF') return 'image/gif';
	return undefined;
}

async function fetchSnapshot(camera) {
	let res = await get(camera);
	if (res.status === 401 && camera.user) {
		const auth = authorization(res.headers['www-authenticate'], camera.url, camera.user, camera.password);
		if (auth) res = await get(camera, { Authorization: auth });
	}
	if (res.status === 401 || res.status === 403) throw new LoginError(`login refused (${res.status})`);
	if (res.status !== 200) throw new Error(`camera answered ${res.status}`);
	let type = String(res.headers['content-type'] || 'image/jpeg');
	// some firmware sends a wrong content type: trust the file header
	const sniffed = sniffImage(res.body);
	if (sniffed) type = sniffed;
	if (!type.startsWith('image/')) {
		// Reolink reports a wrong login as status 200 with a JSON body
		if (/login|password|"rspCode"\s*:\s*-(?:6|7|27)\b|invalid user/i.test(res.body.subarray(0, 2000).toString())) {
			throw new LoginError('login refused');
		}
		// show what the camera sent instead (never contains our credentials, they only go out)
		const seen = res.body.subarray(0, 300).toString().replace(/\s+/g, ' ').trim();
		throw new Error(`camera did not return an image (${type}${seen ? `: ${seen}` : ''})`);
	}
	return { type, body: res.body };
}

/** the configured RTSP address, else the one that belongs to the snapshot URL */
function videoSource(raw, snapshotUrl, user, password) {
	if (!raw) {
		const url = rtspFromSnapshot(snapshotUrl);
		return url && { url, user, password };
	}
	const url = new URL(raw);
	if (!['rtsp:', 'rtsps:'].includes(url.protocol)) throw new Error('not an RTSP address');
	// a login written into the address wins over the camera login
	if (url.username) return { url, user: '', password: '' };
	return { url, user, password };
}

function createCameras(config = {}, log = console, now = Date.now, ffmpeg = 'ffmpeg') {
	const cameras = new Map();
	for (const i of [1, 2, 3, 4]) {
		const raw = String(config[`camera${i}Url`] || '').trim();
		if (!raw) continue;
		let url;
		try {
			url = new URL(raw);
		} catch {
			log.warn?.(`ioFusion: camera ${i} has an invalid URL`);
			continue;
		}
		if (!['http:', 'https:'].includes(url.protocol)) {
			log.warn?.(`ioFusion: camera ${i}: only http and https are supported`);
			continue;
		}
		let user = String(config[`camera${i}User`] || '');
		let password = String(config[`camera${i}Password`] || '');
		try {
			user ||= decodeURIComponent(url.username);
			password ||= decodeURIComponent(url.password);
		} catch {
			// keep the configured values
		}
		url.username = url.password = '';
		const name = String(config[`camera${i}Name`] || '').trim() || `Kamera ${i}`;
		let entityId = `camera.${slug(name) || `camera_${i}`}`;
		if (cameras.has(entityId)) entityId += `_${i}`;
		const insecure = config[`camera${i}SelfSigned`] === true;
		let video;
		try {
			video = videoSource(String(config[`camera${i}VideoUrl`] || '').trim(), url, user, password);
		} catch {
			log.warn?.(`ioFusion: camera ${i}: the video URL must start with rtsp://`);
		}
		cameras.set(entityId, { name, url, user, password, insecure, video, viewers: new Set(), cache: undefined });
	}

	const snapshot = (camera) => {
		if (now() < (camera.pausedUntil || 0)) {
			return Promise.reject(new Error('paused after a refused login'));
		}
		// never a second request while one is still running
		if (!camera.cache || (!camera.cache.pending && now() - camera.cache.at > CACHE_MS)) {
			const cache = (camera.cache = { pending: true, at: now() });
			cache.image = fetchSnapshot(camera).then(
				(image) => {
					camera.failures = 0;
					Object.assign(cache, { pending: false, at: now() });
					return image;
				},
				(error) => {
					Object.assign(cache, { pending: false, at: now() });
					if (error instanceof LoginError) {
						const pause = Math.min(MAX_PAUSE_MS, PAUSE_MS * 2 ** (camera.failures || 0));
						camera.failures = (camera.failures || 0) + 1;
						camera.pausedUntil = now() + pause;
						error.message += `, next try in ${pause / 60_000} minutes (check user and password)`;
						camera.cache = undefined;
					}
					// logged here, once per request, however many viewers wait for it
					log.warn?.(`ioFusion: camera "${camera.name}": ${error.message}`);
					throw error;
				}
			);
		}
		return camera.cache.image;
	};

	function entities() {
		const time = Date.now() / 1000;
		return Object.fromEntries(
			[...cameras].map(([entityId, camera]) => [
				entityId,
				{
					s: 'idle',
					a: { friendly_name: camera.name, entity_picture: `/api/camera_proxy/${entityId}?v=1` },
					c: `iofusion-${entityId}`,
					lc: time,
					lu: time
				}
			])
		);
	}

	/** @returns {boolean} true if the request was a camera request */
	function handle(req, res) {
		const pathname = requestUrlOf(req)?.pathname ?? '';
		const match = /^\/api\/camera_proxy(_stream)?\/([^/]+)$/.exec(pathname);
		if (!match) return false;
		const camera = cameras.get(match[2]);
		if (!camera || req.method !== 'GET') {
			res.writeHead(404);
			res.end();
			return true;
		}
		const fail = () => {
			if (!res.headersSent) res.writeHead(502);
			res.end();
		};
		if (!match[1]) {
			snapshot(camera).then((image) => {
				res.writeHead(200, { 'Content-Type': image.type, 'Cache-Control': 'no-store' });
				res.end(image.body);
			}, fail);
			return true;
		}
		live(camera, res);
		return true;
	}

	const videoAllowed = (camera) =>
		camera.video && now() >= (camera.pausedUntil || 0) && now() >= (camera.videoFailedUntil || 0);

	function videoEnded(camera, reason) {
		camera.stream = undefined;
		camera.videoFailedUntil = now() + VIDEO_RETRY_MS;
		// ffmpeg repeats the address in its messages: never log the login
		let text = reason.replace(/(rtsps?:\/\/)[^/\s]*@/gi, '$1').replace(/\s+/g, ' ');
		// a refused video login must not lock the address: back off, the snapshots stay as they are
		if (/401 Unauthorized|authorization failed/i.test(reason)) {
			const pause = Math.min(MAX_PAUSE_MS, PAUSE_MS * 2 ** (camera.videoRefused || 0));
			camera.videoRefused = (camera.videoRefused || 0) + 1;
			camera.videoFailedUntil = now() + pause;
			text += `, next video try in ${pause / 60_000} minutes`;
		}
		log.warn?.(`ioFusion: camera "${camera.name}": no video, showing snapshots (${text})`);
		const viewers = [...camera.viewers];
		camera.viewers.clear();
		for (const viewer of viewers) viewer.snapshots();
	}

	/** MJPEG: the video of the camera, or its snapshots if there is no video */
	function live(camera, res) {
		let closed = false;
		let timer;
		const write = (type, body) => {
			if (!res.headersSent) {
				res.writeHead(200, { 'Content-Type': 'multipart/x-mixed-replace; boundary=frame', 'Cache-Control': 'no-store' });
			}
			res.write(`--frame\r\nContent-Type: ${type}\r\nContent-Length: ${body.length}\r\n\r\n`);
			res.write(body);
			res.write('\r\n');
		};
		// as fast as the camera delivers them, at most 5 per second
		const next = async () => {
			try {
				const image = await snapshot(camera);
				if (closed) return;
				write(image.type, image.body);
				timer = setTimeout(next, 200);
			} catch {
				if (!res.headersSent) res.writeHead(502);
				res.end();
			}
		};
		const viewer = {
			// a slow connection skips pictures instead of falling behind
			frame: (body) => !res.writableNeedDrain && write('image/jpeg', body),
			snapshots: next
		};
		res.on('close', () => {
			closed = true;
			clearTimeout(timer);
			camera.viewers.delete(viewer);
			if (!camera.viewers.size) stopVideo(camera);
		});
		if (!videoAllowed(camera)) return void next();
		camera.viewers.add(viewer);
		camera.stream ||= startVideo({
			input: withLogin(camera.video.url, camera.video.user, camera.video.password),
			command: ffmpeg,
			onFrame: (body) => {
				camera.videoRefused = 0;
				camera.viewers.forEach((v) => v.frame(body));
			},
			onEnd: (reason) => videoEnded(camera, reason)
		});
	}

	function stopVideo(camera) {
		camera.stream?.stop();
		camera.stream = undefined;
	}

	/** stops every running ffmpeg */
	function stop() {
		cameras.forEach(stopVideo);
	}

	return { entities, handle, stop };
}

module.exports = { createCameras, authorization, requestUrl };
