'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { Bridge } = require('../lib/bridge');

const st = (name, role, type, extra = {}) => ({ type: 'state', common: { name, role, type, write: true, ...extra } });

function setup(dashboardText) {
	const list = [
		{ id: 'knx.0.licht', obj: st('Licht', 'switch', 'boolean'), state: { val: true } },
		{ id: 'sonos.0.volume', obj: st('Lautstaerke', 'level.volume', 'number', { unit: '%' }), state: { val: 30 } },
		{ id: 'hue.0.lampe', obj: st('Lampe', 'switch', 'boolean'), state: { val: false } }
	];
	const bridge = new Bridge(
		{ list: async () => list, setState: async () => {}, onStateChange: () => {} },
		{ token: 't', log: { info() {} }, isLive: (id) => id.startsWith('knx.'), referenced: () => dashboardText.value }
	);
	return bridge;
}

test('every object is listed, but only live ones carry full data and updates', async () => {
	const text = { value: '' };
	const bridge = setup(text);
	await bridge.init();
	assert.strictEqual(bridge.registry.size, 3);
	assert.deepStrictEqual([...bridge.live], ['switch.knx_0_licht']);

	const all = bridge.allEntities();
	assert.strictEqual(Object.keys(all).length, 3);
	const stub = all['switch.hue_0_lampe'];
	assert.strictEqual(stub.s, 'off');
	assert.ok(stub.a.friendly_name);
	assert.ok(Object.keys(stub.a).length <= 5);

	// stubs push no updates
	const sent = [];
	bridge.send = (ws, m) => sent.push(m);
	bridge.clients.add({ ws: {}, entitySubs: new Set([1]), notificationSubs: new Set() });
	bridge.onIobState('hue.0.lampe', { val: true });
	assert.strictEqual(sent.length, 0);
	bridge.onIobState('knx.0.licht', { val: false });
	assert.strictEqual(sent.length, 1);
});

test('an entity used in the dashboard becomes live without restart', async () => {
	const text = { value: '' };
	const bridge = setup(text);
	await bridge.init();
	const sent = [];
	bridge.send = (ws, m) => sent.push(m);
	bridge.clients.add({ ws: {}, entitySubs: new Set([1]), notificationSubs: new Set() });

	text.value = 'items:\n  - entity_id: switch.hue_0_lampe\n';
	bridge.checkDashboard();
	assert.ok(bridge.live.has('switch.hue_0_lampe'));
	assert.deepStrictEqual(Object.keys(sent[0].event.a), ['switch.hue_0_lampe']);
	bridge.onIobState('hue.0.lampe', { val: true });
	assert.strictEqual(sent.length, 2);
});
