'use strict';

const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const { createHash } = require('node:crypto');
const { buildRegistry, compressedEntity, serviceToWrites } = require('../lib/entities');
const { createCameras, requestUrl } = require('../lib/cameras');

const obj = (common, id) => ({ id, obj: { _id: id, type: 'state', common: { name: id.split('.').pop(), ...common } } });

test('states needed by the tiles are exposed without "all data points"', () => {
	const registry = buildRegistry([
		obj({ type: 'number', role: 'level', read: false, write: true }, 'knx.0.Heizung.EG.Heizung_EG_Wohn_Aktueller_Sollwert'),
		obj({ type: 'number', role: 'state', write: false }, 'solaredge-modbus.0.meter.1.M_AC_Power'),
		obj({ type: 'number', role: 'variable' }, 'mqtt.0.anlage.sensor.exhaust_air_temperature'),
		obj({ type: 'number', role: 'state' }, 'solaredge-modbus.0.meter.1.M_Exported')
	]);
	assert.deepStrictEqual([...registry.keys()], [
		'sensor.knx_0_heizung_eg_heizung_eg_wohn_aktueller_sollwert',
		'sensor.solaredge_modbus_0_meter_1_m_ac_power',
		'sensor.mqtt_0_anlage_sensor_exhaust_air_temperature'
	]);
	const entry = registry.get('sensor.knx_0_heizung_eg_heizung_eg_wohn_aktueller_sollwert');
	assert.strictEqual(compressedEntity(entry, { val: 21 }).a.unit_of_measurement, '°C');
	assert.strictEqual(serviceToWrites(entry, 'sensor', 'set_value', { value: 30 }, 21), undefined);
});

test('time states become input_text and only accept HH:MM', () => {
	const id = '0_userdata.0.Wärmepumpe.Warmwasser.Morgenzeit.1_Montag';
	const registry = buildRegistry([obj({ type: 'string', role: 'text', write: true }, id), obj({ type: 'string', role: 'text', write: true }, '0_userdata.0.note')]);
	const entry = registry.get('input_text.0_userdata_0_w_rmepumpe_warmwasser_morgenzeit_1_montag');
	assert.strictEqual(registry.size, 1);
	assert.deepStrictEqual(serviceToWrites(entry, 'input_text', 'set_value', { value: '07:15' }, '09:30'), [{ id, val: '07:15' }]);
	for (const value of ['25:00', '7', '', 'abc', undefined]) {
		assert.strictEqual(serviceToWrites(entry, 'input_text', 'set_value', { value }, '09:30'), undefined);
	}
});

test('camera proxy: digest login, no credentials towards the browser, only configured cameras', async (t) => {
	const md5 = (s) => createHash('md5').update(s).digest('hex');
	const camera = http.createServer((req, res) => {
		const p = Object.fromEntries([...String(req.headers.authorization).matchAll(/(\w+)="?([^",]+)"?/g)].map((m) => [m[1], m[2]]));
		const expected = md5(`${md5('viewer:cam:geheim')}:abc:${p.nc}:${p.cnonce}:auth:${md5(`GET:${req.url}`)}`);
		if (p.response !== expected) {
			res.writeHead(401, { 'WWW-Authenticate': 'Digest realm="cam", nonce="abc", qop="auth"' });
			return res.end();
		}
		res.writeHead(200, { 'Content-Type': 'image/jpeg' });
		res.end('JPEG');
	});
	await new Promise((r) => camera.listen(0, '127.0.0.1', r));
	const cameras = createCameras(
		{ camera1Name: 'Haustür', camera1Url: `http://127.0.0.1:${camera.address().port}/picture`, camera1User: 'viewer', camera1Password: 'geheim' },
		{ warn() {} }
	);
	const proxy = http.createServer((req, res) => {
		if (!cameras.handle(req, res)) res.end('other');
	});
	await new Promise((r) => proxy.listen(0, '127.0.0.1', r));
	t.after(() => (camera.close(), proxy.close()));
	const base = `http://127.0.0.1:${proxy.address().port}`;

	assert.ok(!/geheim|viewer|127\.0\.0\.1/.test(JSON.stringify(cameras.entities())));
	const res = await fetch(`${base}/api/camera_proxy/camera.haust_r?v=1&date=1`);
	assert.strictEqual(res.status, 200);
	assert.strictEqual(await res.text(), 'JPEG');
	assert.strictEqual((await fetch(`${base}/api/camera_proxy/camera.other?url=http://example.org`)).status, 404);
});

test('Reolink gets its login as parameters, other cameras keep their URL', () => {
	const login = { user: 'u', password: 'p&w' };
	const reolink = requestUrl({ ...login, url: new URL('http://cam/cgi-bin/api.cgi?cmd=Snap&channel=0') });
	assert.strictEqual(reolink.searchParams.get('password'), 'p&w');
	assert.ok(reolink.searchParams.get('rs'));
	const special = requestUrl({ user: 'admin', password: '!Qu*i(n)x&y', url: new URL('http://cam/cgi-bin/api.cgi?cmd=Snap&channel=0') });
	assert.ok(special.href.includes('password=!Qu*i(n)x%26y&'), special.href);
	assert.strictEqual(special.searchParams.get('password'), '!Qu*i(n)x&y');
	const hik = new URL('http://cam/ISAPI/Streaming/channels/101/picture');
	assert.strictEqual(requestUrl({ ...login, url: hik }), hik);
});

test('camera proxy: a JPEG with a wrong content type is still shown, a JSON error is not', async (t) => {
	const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
	let mode = 'jpeg';
	const camera = http.createServer((req, res) => {
		if (mode === 'jpeg') {
			res.writeHead(200, { 'Content-Type': 'application/octet-stream' });
			return res.end(jpeg);
		}
		res.writeHead(200, { 'Content-Type': 'text/html' });
		res.end('[{"cmd":"Snap","code":1,"error":{"detail":"max session","rspCode":-5}}]');
	});
	await new Promise((r) => camera.listen(0, '127.0.0.1', r));
	const warnings = [];
	const cameras = createCameras({ camera1Name: 'Garage', camera1Url: `http://127.0.0.1:${camera.address().port}/x` }, { warn: (m) => warnings.push(m) });
	const proxy = http.createServer((req, res) => cameras.handle(req, res));
	await new Promise((r) => proxy.listen(0, '127.0.0.1', r));
	t.after(() => (camera.close(), proxy.close()));
	const url = `http://127.0.0.1:${proxy.address().port}/api/camera_proxy/camera.garage`;

	const ok = await fetch(`${url}?v=1`);
	assert.strictEqual(ok.status, 200);
	assert.strictEqual(ok.headers.get('content-type'), 'image/jpeg');
	assert.deepStrictEqual(Buffer.from(await ok.arrayBuffer()), jpeg);

	mode = 'json';
	await new Promise((r) => setTimeout(r, 1000)); // cache of the last picture
	const bad = await fetch(`${url}?v=2`);
	assert.notStrictEqual(bad.status, 200);
	assert.ok(warnings.some((w) => w.includes('max session')), warnings.join('|'));
});

test('camera proxy: Reolink "invalid user" counts as a refused login (pause, no hammering)', async (t) => {
	let hits = 0;
	const camera = http.createServer((req, res) => {
		hits++;
		res.writeHead(200, { 'Content-Type': 'text/html' });
		res.end('[{"cmd":"Snap","code":1,"error":{"detail":"invalid user","rspCode":-27}}]');
	});
	await new Promise((r) => camera.listen(0, '127.0.0.1', r));
	const cameras = createCameras({ camera1Name: 'Garage', camera1Url: `http://127.0.0.1:${camera.address().port}/x` }, { warn() {} });
	const proxy = http.createServer((req, res) => cameras.handle(req, res));
	await new Promise((r) => proxy.listen(0, '127.0.0.1', r));
	t.after(() => (camera.close(), proxy.close()));
	const url = `http://127.0.0.1:${proxy.address().port}/api/camera_proxy/camera.garage`;
	await fetch(`${url}?v=1`);
	await fetch(`${url}?v=2`);
	await fetch(`${url}?v=3`);
	assert.strictEqual(hits, 1);
});
