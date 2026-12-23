'use strict';

const http = require('node:http');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { requestUrlOf } = require('./url');

/**
 * Serves the built SvelteKit app and the Home Assistant compatible
 * WebSocket (/api/websocket) on one port.
 *
 * @param {{port: number, bind: string, dataDir: string, token: string, bridge: import('./bridge').Bridge, log?: object}} options
 */
function hostOf(origin) {
	try {
		return new URL(origin).host;
	} catch {
		return undefined;
	}
}

async function startServer({ port, bind, dataDir, token, bridge, auth, cameras, lang, log = console }) {
	// the SvelteKit handler reads these at import time / per request
	process.env.DATA_DIR = dataDir;
	process.env.IOFUSION_TOKEN = token;
	process.env.BODY_SIZE_LIMIT = process.env.BODY_SIZE_LIMIT || '10M';
	process.env.CLIENT_DIR = path.join(__dirname, '..', 'frontend', 'build', 'client');
	if (lang) process.env.IOFUSION_LANG = lang;
	process.env.IOFUSION_AUTH = auth?.enabled ? '1' : '0';
	delete process.env.HASS_URL; // origin of the request is used instead

	const handlerPath = path.join(__dirname, '..', 'frontend', 'build', 'handler.js');
	const { handler } = await import(pathToFileURL(handlerPath).href);

	// a malformed request must never end the process
	const failed = (error) => log.warn?.(`ioFusion: request failed: ${error?.message || error}`);

	const server = http.createServer((req, res) => {
		const broken = (error) => {
			failed(error);
			if (!res.headersSent) res.writeHead(400);
			res.end();
		};
		try {
			if (!requestUrlOf(req)) return broken(new Error('invalid request path'));
			// login page, logout and the gate in front of everything else
			const answered = auth?.handle(req, res);
			if (answered) return void Promise.resolve(answered).catch(broken);
			// camera snapshots, only for the cameras of the instance configuration
			if (cameras?.handle(req, res)) return;
			handler(req, res, () => {
				res.statusCode = 404;
				res.end('Not found');
			});
		} catch (error) {
			broken(error);
		}
	});

	server.on('upgrade', (req, socket, head) => {
		const reject = (status) => {
			log.warn?.(`ioFusion: WebSocket refused (${status}) for origin ${req.headers.origin || '-'}, host ${req.headers.host}`);
			socket.write(`HTTP/1.1 ${status}\r\nConnection: close\r\n\r\n`);
			socket.destroy();
		};
		try {
			const url = requestUrlOf(req);
			if (!url) return reject('400 Bad Request');
			if (auth?.enabled) {
				if (!auth.isAuthed(req)) return reject('401 Unauthorized');
				// refuse cross-site WebSocket connections
				const origin = req.headers.origin;
				if (origin && hostOf(origin) !== req.headers.host) return reject('403 Forbidden');
			}
			if (url.pathname === '/api/websocket') {
				bridge.handleUpgrade(req, socket, head);
			} else {
				socket.destroy();
			}
		} catch (error) {
			failed(error);
			socket.destroy();
		}
	});

	await new Promise((resolve, reject) => {
		server.once('error', reject);
		server.listen(port, bind, resolve);
	});
	log.info?.(`ioFusion listening on http://${bind}:${port}`);
	return server;
}

module.exports = { startServer };
