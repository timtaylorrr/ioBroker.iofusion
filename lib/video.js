'use strict';

/**
 * Real video for the live view: ffmpeg reads the RTSP stream of a camera and writes
 * JPEG pictures, which the browser plays as MJPEG. One ffmpeg per camera, shared by
 * all viewers, stopped as soon as nobody watches.
 */
const { spawn } = require('node:child_process');

const FPS = 12;
const STALL_MS = 10_000;
const SOI = Buffer.from([0xff, 0xd8]);
const EOI = Buffer.from([0xff, 0xd9]);
const MAX_BUFFER = 10 * 1024 * 1024;

/** RTSP address (without login) belonging to a Hikvision or Reolink snapshot URL */
function rtspFromSnapshot(url) {
	const hikvision = /\/Streaming\/channels\/(\d+)\/picture$/i.exec(url.pathname);
	if (hikvision) return new URL(`rtsp://${url.hostname}:554/Streaming/Channels/${hikvision[1]}`);
	if (/\/cgi-bin\/api\.cgi$/.test(url.pathname) && url.searchParams.get('cmd') === 'Snap') {
		const channel = String((Number(url.searchParams.get('channel')) || 0) + 1).padStart(2, '0');
		// the small stream: enough for a tile, little work for the ioBroker host
		return new URL(`rtsp://${url.hostname}:554/h264Preview_${channel}_sub`);
	}
	return undefined;
}

/** the address ffmpeg gets, with the camera login */
function withLogin(url, user, password) {
	if (!user) return url.href;
	const login = `${encodeURIComponent(user)}:${encodeURIComponent(password)}`;
	return `${url.protocol}//${login}@${url.host}${url.pathname}${url.search}`;
}

function ffmpegArgs(input) {
	return [
		'-hide_banner', '-nostdin', '-loglevel', 'error',
		'-rtsp_transport', 'tcp', '-fflags', 'nobuffer', '-flags', 'low_delay',
		'-i', input,
		'-an', '-vf', `fps=${FPS},scale='min(1280,iw)':-2`,
		'-c:v', 'mjpeg', '-q:v', '6', '-f', 'image2pipe', 'pipe:1'
	];
}

/** cuts the ffmpeg output into single JPEG pictures */
function createSplitter(onFrame) {
	let buffer = Buffer.alloc(0);
	return (chunk) => {
		buffer = Buffer.concat([buffer, chunk]);
		for (;;) {
			const start = buffer.indexOf(SOI);
			const end = start < 0 ? -1 : buffer.indexOf(EOI, start + 2);
			if (end < 0) break;
			onFrame(buffer.subarray(start, end + 2));
			buffer = buffer.subarray(end + 2);
		}
		if (buffer.length > MAX_BUFFER) buffer = Buffer.alloc(0);
	};
}

/**
 * Starts ffmpeg for one camera.
 * onFrame gets every picture, onEnd is called once with the error text when ffmpeg stops by itself.
 */
function startVideo({ input, command = 'ffmpeg', onFrame, onEnd, stallMs = STALL_MS }) {
	let errors = '';
	let done = false;
	let timer;
	const child = spawn(command, ffmpegArgs(input), { stdio: ['ignore', 'pipe', 'pipe'] });
	const finish = (reason) => {
		if (done) return;
		done = true;
		clearTimeout(timer);
		child.kill('SIGKILL');
		onEnd(reason);
	};
	const watch = () => {
		clearTimeout(timer);
		timer = setTimeout(() => finish(errors.trim() || 'no picture from the camera'), stallMs);
	};
	const split = createSplitter((frame) => {
		watch();
		onFrame(frame);
	});
	watch();
	child.stdout.on('data', (chunk) => {
		if (!done) split(chunk);
	});
	child.stderr.on('data', (chunk) => {
		errors = (errors + chunk).slice(-500);
	});
	child.on('error', (error) =>
		finish(error.code === 'ENOENT' ? 'ffmpeg is not installed on the ioBroker host' : error.message)
	);
	child.on('close', (code) => finish(errors.trim() || `ffmpeg stopped (${code})`));
	return {
		stop() {
			done = true;
			clearTimeout(timer);
			child.kill('SIGKILL');
		}
	};
}

module.exports = { startVideo, rtspFromSnapshot, withLogin, createSplitter };
