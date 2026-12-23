'use strict';

const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const net = require('node:net');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { buildRegistry, domainOf, serviceToWrites } = require('../lib/entities');
const { Bridge } = require('../lib/bridge');
const { createCameras } = require('../lib/cameras');
const { createAuth } = require('../lib/auth');
const { startServer } = require('../lib/server');

const state = (common) => ({ type: 'state', common });
const quiet = { info() {}, warn() {}, debug() {}, error() {} };

test('broken request paths are answered, the process survives', async (t) => {
	const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'iofusion-'));
	const cameras = createCameras({ camera1Url: 'http://127.0.0.1:1/x' }, quiet);
	for (const enabled of [false, true]) {
		const auth = createAuth({ enabled, username: 'u', password: 'p', dataDir, lang: 'de', log: quiet });
		const server = await startServer({ auth, cameras, port: 0, bind: '127.0.0.1', dataDir, token: 't', bridge: {}, log: quiet });
		t.after(() => server.close());
		const send = (head) =>
			new Promise((resolve, reject) => {
				const socket = net.connect(server.address().port, '127.0.0.1', () => socket.write(head));
				let data = '';
				socket.on('data', (d) => (data += d));
				socket.on('end', () => resolve(data));
				socket.on('close', () => resolve(data));
				socket.on('error', reject);
				socket.setTimeout(3000, () => socket.destroy());
			});
		for (const target of ['//', '//[', '*']) {
			assert.match(await send(`GET ${target} HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n`), /^HTTP\/1\.1 \d{3}/, target);
			await send(`GET ${target} HTTP/1.1\r\nHost: x\r\nOrigin: null\r\nConnection: Upgrade\r\nUpgrade: websocket\r\n\r\n`);
		}
		assert.match(await send('GET /api/camera_proxy/camera.nix HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n'), /^HTTP\/1\.1 (401|404)/);
	}
});

test('the tile rules never change the type of an entity', () => {
	const setpoint = state({ type: 'number', role: 'level.temperature', name: 'Aktueller Sollwert' });
	assert.strictEqual(domainOf(setpoint, false, 'knx.0.x.Aktueller_Sollwert'), 'climate');
	const sensor = state({ type: 'boolean', role: 'sensor', name: 'Uhrzeit ok' });
	assert.strictEqual(domainOf(sensor, false, 'a.0.b'), 'binary_sensor');
	const player = state({ type: 'string', role: 'media.state', write: true, name: 'Uhrzeit' });
	assert.strictEqual(domainOf(player, false, 'a.0.b'), 'media_player');
});

test('morning times are limited to the window of the script', () => {
	const obj = state({ type: 'string', role: 'text', write: true, name: 'WW Morgenzeit (HH:MM)' });
	const id = '0_userdata.0.Wärmepumpe.Warmwasser.Morgenzeit.1_Montag';
	const entry = [...buildRegistry([{ id, obj }]).values()][0];
	const write = (value) => serviceToWrites(entry, 'input_text', 'set_value', { value });
	assert.deepStrictEqual(write('3:00'), [{ id, val: '03:00' }]);
	assert.deepStrictEqual(write('15:00'), [{ id, val: '15:00' }]);
	assert.strictEqual(write('02:59'), undefined);
	assert.strictEqual(write('15:01'), undefined);
});

test('a service of another domain writes nothing', async () => {
	const writes = [];
	const obj = state({ type: 'number', role: 'value', write: false, name: 'x' });
	const bridge = new Bridge(
		{ list: async () => [{ id: 'a.0.x', obj, state: { val: 1 } }], setState: async (...w) => writes.push(w), onStateChange() {} },
		{ token: 't', log: quiet }
	);
	await bridge.init();
	const sent = [];
	const client = { ws: { OPEN: 1, readyState: 1, send: (m) => sent.push(JSON.parse(m)) } };
	for (const domain of ['switch', 'light', 'button']) {
		await bridge.callService(client, { id: 1, domain, service: domain === 'button' ? 'press' : 'turn_on', service_data: { entity_id: 'sensor.a_0_x' } });
	}
	assert.deepStrictEqual(writes, []);
	assert.ok(sent.every((m) => m.success === false));
});

test('after a refused camera login there is a growing pause', async (t) => {
	let requests = 0;
	const camera = http.createServer((req, res) => {
		requests++;
		res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="cam"' });
		res.end();
	});
	await new Promise((r) => camera.listen(0, '127.0.0.1', r));
	let clock = 1_000_000;
	const warnings = [];
	const cameras = createCameras(
		{ camera1Name: 'Tor', camera1Url: `http://127.0.0.1:${camera.address().port}/p`, camera1User: 'u', camera1Password: 'falsch' },
		{ warn: (m) => warnings.push(m) },
		() => clock
	);
	const proxy = http.createServer((req, res) => cameras.handle(req, res));
	await new Promise((r) => proxy.listen(0, '127.0.0.1', r));
	t.after(() => (camera.close(), proxy.close()));
	const load = () => fetch(`http://127.0.0.1:${proxy.address().port}/api/camera_proxy/camera.tor`).then((r) => r.status);

	assert.strictEqual(await load(), 502);
	assert.strictEqual(requests, 2, warnings.join()); // challenge + one login attempt
	clock += 4 * 60_000;
	await load();
	assert.strictEqual(requests, 2);
	clock += 2 * 60_000;
	await load();
	assert.strictEqual(requests, 4);
	clock += 6 * 60_000; // second pause is twice as long
	await load();
	assert.strictEqual(requests, 4);
	assert.strictEqual(warnings.length, 2);
	assert.ok(!warnings.join().includes('falsch'));
});
