'use strict';

const { WebSocketServer } = require('ws');
const { buildRegistry, sourceIds, compressedEntity, serviceToWrites } = require('./entities');
const { Notifications } = require('./notifications');
const { listStatisticIds, statisticsDuringPeriod, historyStream } = require('./history');

const HA_VERSION = '2025.1.0';

/**
 * Speaks the subset of the Home Assistant WebSocket API that the ha-fusion
 * frontend needs, backed by an ioBroker data source.
 *
 * @typedef {object} Iob
 * @property {() => Promise<Array<{id: string, obj: object, state: object|null}>>} list
 * @property {(id: string, val: any) => Promise<void>} setState
 * @property {(cb: (id: string, state: object|null) => void) => void} onStateChange
 */
const SLIM_ATTRIBUTES = ['friendly_name', 'unit_of_measurement', 'device_class', 'supported_features', 'icon'];

/** Entity without live updates: just enough for the picker (name, unit, kind). */
function slimEntity(full) {
	const a = {};
	for (const key of SLIM_ATTRIBUTES) if (full.a?.[key] !== undefined) a[key] = full.a[key];
	return { ...full, a };
}

class Bridge {
	/**
	 * @param {Iob} iob
	 * @param {{token: string, log?: object, config?: object}} options
	 */
	constructor(iob, options) {
		this.iob = iob;
		this.token = options.token;
		this.log = options.log || console;
		this.haConfig = options.config || {};
		this.registry = new Map(); // entity_id -> { id, obj, domain }
		this.byIobId = new Map(); // iobroker id -> entity_id[] (a state can feed several entities)
		this.invertCover = !!options.invertCover;
		this.exposeAll = !!options.exposeAll;
		// Every object is listed (so the picker finds everything). Only "live" entities get
		// full attributes and push updates: those matching `isLive` plus the ones the
		// dashboard uses (`referenced()` returns the dashboard text). The rest are slim stubs.
		this.isLive = options.isLive || (() => true);
		this.referenced = options.referenced || (() => '');
		this.live = new Set();
		this.getState = (id) => this.states.get(id);
		this.states = new Map(); // iobroker id -> state
		this.cameras = options.cameras;
		this.clients = new Set();
		this.maxHoldMs = 60_000;
		this.notifications = new Notifications();
		this.lang = options.config?.language || 'en';
		// compress big frames (the entity list of a large installation): about 1.8 MB -> a few hundred KB
		this.wss = new WebSocketServer({ noServer: true, perMessageDeflate: { threshold: 1024, zlibDeflateOptions: { level: 3 } } });
		this.wss.on('connection', (ws) => this.onConnection(ws));
	}

	/** @returns {string[]} entity ids that became live */
	computeLive() {
		const text = this.referenced() || '';
		const next = new Set();
		for (const [entityId, entry] of this.registry) {
			if (this.isLive(entry.id) || (text && text.includes(entityId))) next.add(entityId);
		}
		const added = [...next].filter((entityId) => !this.live.has(entityId));
		const removed = [...this.live].filter((entityId) => !next.has(entityId));
		this.live = next;
		return { added, removed };
	}

	/** The dashboard file may change (saved in the browser): promote newly used entities. */
	checkDashboard() {
		const { added } = this.computeLive();
		if (!added.length) return;
		const a = {};
		for (const entityId of added) {
			const entry = this.registry.get(entityId);
			a[entityId] = compressedEntity(entry, this.states.get(entry.id), this.getState);
		}
		for (const client of this.clients) {
			for (const subId of client.entitySubs) this.send(client.ws, { id: subId, type: 'event', event: { a } });
		}
		this.log.info?.(`ioFusion: ${added.length} entities are now live (used in the dashboard)`);
	}

	async init() {
		const list = await this.iob.list();
		this.registry = buildRegistry(list, { invertCover: this.invertCover, exposeAll: this.exposeAll });
		this.byIobId.clear();
		for (const [entityId, entry] of this.registry) {
			for (const iobId of sourceIds(entry)) {
				if (!this.byIobId.has(iobId)) this.byIobId.set(iobId, []);
				this.byIobId.get(iobId).push(entityId);
			}
		}
		for (const { id, state } of list) if (this.byIobId.has(id)) this.states.set(id, state);
		this.computeLive();
		for (const [entityId, entry] of this.registry) {
			if (this.live.has(entityId)) this.notifications.update(entityId, entry, this.states.get(entry.id), this.lang);
		}
		this.dashboardTimer = setInterval(() => this.checkDashboard(), 5000);
		this.dashboardTimer.unref?.();
		this.iob.onStateChange((id, state) => this.onIobState(id, state));
		this.log.info?.(`ioFusion: ${this.registry.size} entities exposed, ${this.live.size} of them live`);
	}

	/** Called by the http server for `Upgrade` requests on /api/websocket */
	handleUpgrade(req, socket, head) {
		this.wss.handleUpgrade(req, socket, head, (ws) => this.wss.emit('connection', ws, req));
	}

	close() {
		clearInterval(this.dashboardTimer);
		for (const client of this.clients) client.ws.terminate();
		this.wss.close();
	}

	// ---------- ioBroker -> clients ----------

	onIobState(id, state) {
		const entityIds = this.byIobId.get(id);
		if (!entityIds) return;
		this.states.set(id, state);
		const a = {};
		for (const entityId of entityIds) {
			if (!this.live.has(entityId)) continue;
			const entry = this.registry.get(entityId);
			a[entityId] = compressedEntity(entry, this.states.get(entry.id), this.getState);
			const change = this.notifications.update(entityId, entry, this.states.get(entry.id), this.lang);
			if (change) this.broadcastNotification(change);
		}
		if (!Object.keys(a).length) return;
		for (const client of this.clients) {
			for (const subId of client.entitySubs) {
				this.send(client.ws, { id: subId, type: 'event', event: { a } });
			}
		}
	}

	broadcastNotification(change) {
		for (const client of this.clients) {
			for (const subId of client.notificationSubs) {
				this.send(client.ws, { id: subId, type: 'event', event: change });
			}
		}
	}

	/**
	 * Re-read the objects (a state was added, removed or its role changed) and tell
	 * the connected browsers what disappeared and what is new.
	 */
	async refresh() {
		const list = await this.iob.list();
		const old = new Set(this.registry.keys());
		this.registry = buildRegistry(list, { invertCover: this.invertCover, exposeAll: this.exposeAll });
		this.byIobId.clear();
		this.states.clear();
		for (const [entityId, entry] of this.registry) {
			for (const iobId of sourceIds(entry)) {
				if (!this.byIobId.has(iobId)) this.byIobId.set(iobId, []);
				this.byIobId.get(iobId).push(entityId);
			}
		}
		for (const { id, state } of list) if (this.byIobId.has(id)) this.states.set(id, state);

		this.computeLive();
		const removed = [...old].filter((entityId) => !this.registry.has(entityId));
		// full list for live entities, stubs only for entities that are new in the picker
		const all = this.allEntities();
		const a = {};
		for (const [entityId, value] of Object.entries(all)) {
			if (this.live.has(entityId) || !old.has(entityId)) a[entityId] = value;
		}
		const event = { a };
		if (removed.length) event.r = removed;
		for (const client of this.clients) {
			for (const subId of client.entitySubs) this.send(client.ws, { id: subId, type: 'event', event });
		}
		for (const [entityId, entry] of this.registry) {
			if (!this.live.has(entityId)) continue;
			const change = this.notifications.update(entityId, entry, this.states.get(entry.id), this.lang);
			if (change) this.broadcastNotification(change);
		}
		this.log.info?.(`ioFusion: ${this.registry.size} entities exposed, ${this.live.size} live (${removed.length} removed)`);
	}

	allEntities() {
		const a = {};
		for (const [entityId, entry] of this.registry) {
			const full = compressedEntity(entry, this.states.get(entry.id), this.getState);
			a[entityId] = this.live.has(entityId) ? full : slimEntity(full);
		}
		return Object.assign(a, this.cameras?.entities());
	}

	// ---------- clients ----------

	send(ws, message) {
		if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(message));
	}

	onConnection(ws) {
		const client = { ws, authed: false, entitySubs: new Set(), notificationSubs: new Set(), held: new Map() };
		this.clients.add(client);
		this.send(ws, { type: 'auth_required', ha_version: HA_VERSION });

		ws.on('message', async (raw) => {
			let msg;
			try {
				msg = JSON.parse(raw.toString());
			} catch {
				return ws.close();
			}
			try {
				await this.onMessage(client, msg);
			} catch (error) {
				this.log.error?.(`ioFusion: ${error?.stack || error}`);
				if (msg?.id !== undefined) this.fail(client, msg.id, 'home_assistant_error', String(error?.message || error));
			}
		});
		const gone = () => {
			this.clients.delete(client);
			this.releaseAll(client);
		};
		ws.on('close', gone);
		ws.on('error', gone);
	}

	ok(client, id, result = null) {
		this.send(client.ws, { id, type: 'result', success: true, result });
	}

	fail(client, id, code, message) {
		this.send(client.ws, { id, type: 'result', success: false, error: { code, message } });
	}

	async onMessage(client, msg) {
		if (!client.authed) {
			if (msg.type === 'auth' && msg.access_token === this.token) {
				client.authed = true;
				return this.send(client.ws, { type: 'auth_ok', ha_version: HA_VERSION });
			}
			this.log.warn?.('ioFusion: WebSocket login refused: invalid access token (reload the page)');
			this.send(client.ws, { type: 'auth_invalid', message: 'Invalid access token' });
			return client.ws.close();
		}

		const { id } = msg;
		switch (msg.type) {
			case 'ping':
				return this.send(client.ws, { id, type: 'pong' });

			case 'supported_features':
				return this.ok(client, id);

			case 'subscribe_entities':
				client.entitySubs.add(id);
				this.ok(client, id);
				return this.send(client.ws, { id, type: 'event', event: { a: this.allEntities() } });

			case 'unsubscribe_events':
				client.entitySubs.delete(msg.subscription);
				client.notificationSubs.delete(msg.subscription);
				return this.ok(client, id);

			case 'get_states':
				return this.ok(
					client,
					id,
					Object.entries(this.allEntities()).map(([entity_id, e]) => ({
						entity_id,
						state: e.s,
						attributes: e.a,
						last_changed: new Date(e.lc * 1000).toISOString(),
						last_updated: new Date(e.lu * 1000).toISOString(),
						context: { id: e.c, parent_id: null, user_id: null }
					}))
				);

			case 'get_config':
				return this.ok(client, id, this.config());

			case 'get_services':
				return this.ok(client, id, this.services());

			case 'call_service':
				return this.callService(client, msg);

			// subscriptions we accept but never fire (keeps the UI happy)
			case 'recorder/list_statistic_ids':
				return this.ok(client, id, listStatisticIds(this.registry, this.iob.historyInstance));

			case 'recorder/validate_statistics':
				return this.ok(client, id, {});

			case 'recorder/statistics_during_period':
				return this.ok(client, id, await statisticsDuringPeriod(this.iob, this.registry, msg));

			case 'history/stream': {
				const data = await historyStream(this.iob, this.registry, this.states, msg);
				this.ok(client, id);
				return this.send(client.ws, { id, type: 'event', event: data });
			}

			case 'frontend/get_user_data':
				return this.ok(client, id, { value: null });

			case 'frontend/set_user_data':
				return this.ok(client, id);

			case 'subscribe_events':
			case 'subscribe_trigger':
				return this.ok(client, id);

			case 'persistent_notification/subscribe':
				client.notificationSubs.add(id);
				this.ok(client, id);
				return this.send(client.ws, {
					id,
					type: 'event',
					event: { type: 'current', notifications: this.notifications.toObject() }
				});

			default:
				return this.fail(client, id, 'unknown_command', `Unsupported command: ${msg.type}`);
		}
	}

	async callService(client, msg) {
		const { id, domain, service } = msg;
		const data = { ...(msg.service_data || {}) };
		if (domain === 'persistent_notification') {
			if (service === 'dismiss') {
				const change = this.notifications.dismiss(data.notification_id);
				if (change) this.broadcastNotification(change);
				return this.ok(client, id, { context: { id: `iofusion-${Date.now()}`, parent_id: null, user_id: null } });
			}
			return this.fail(client, id, 'service_not_found', `${domain}.${service} is not supported`);
		}
		const target = msg.target || {};
		let entityIds = data.entity_id ?? target.entity_id ?? [];
		if (!Array.isArray(entityIds)) entityIds = [entityIds];

		const writes = [];
		for (const entityId of entityIds) {
			const entry = this.registry.get(entityId);
			if (!entry) {
				this.log.warn?.(`ioFusion: call for unknown entity ${entityId}`);
				return this.fail(client, id, 'not_found', `Unknown entity ${entityId}`);
			}
			this.log.debug?.(`ioFusion: ${domain}.${service} ${entityId} ${JSON.stringify(data)}`);
			// a service only works on entities of its own domain (turn_on must not write a sensor)
			if (domain !== 'homeassistant' && domain !== entry.domain) {
				this.log.warn?.(`ioFusion: ${domain}.${service} does not fit ${entityId}`);
				return this.fail(client, id, 'service_not_found', `${domain}.${service} is not supported for ${entityId}`);
			}
			const current = this.states.get(entry.id)?.val;
			// homeassistant.toggle / turn_on / turn_off work for every domain: use the entity's own
			const effectiveDomain = domain === 'homeassistant' ? entry.domain : domain;
			const result = serviceToWrites(entry, effectiveDomain, service, data, current, (iobId) => this.states.get(iobId)?.val);
			if (!result) {
				this.log.warn?.(`ioFusion: ${domain}.${service} is not supported for ${entityId} (${entry.id})`);
				return this.fail(client, id, 'service_not_found', `${domain}.${service} is not supported`);
			}
			writes.push(...result);
		}
		// arm or disarm before writing: the release must not overtake a slow "on"
		for (const entityId of entityIds) {
			this.release(client, entityId);
			if (data.hold && service === 'turn_on') this.hold(client, entityId);
		}
		for (const w of writes) {
			this.log.debug?.(`ioFusion: write ${w.id} = ${JSON.stringify(w.val)}`);
			await this.iob.setState(w.id, w.val);
		}
		this.ok(client, id, { context: { id: `iofusion-${Date.now()}`, parent_id: null, user_id: null } });
	}

	// "hold to trigger" tiles: whatever a browser holds on is switched off again when the
	// browser disappears or after MAX_HOLD_MS, even if the release never arrives
	hold(client, entityId) {
		client.held ??= new Map();
		const timer = setTimeout(() => this.switchOff(client, entityId), this.maxHoldMs);
		timer.unref?.();
		client.held.set(entityId, timer);
	}

	release(client, entityId) {
		clearTimeout(client.held?.get(entityId));
		client.held?.delete(entityId);
	}

	releaseAll(client) {
		for (const entityId of [...(client.held?.keys() ?? [])]) this.switchOff(client, entityId);
	}

	switchOff(client, entityId) {
		this.release(client, entityId);
		const entry = this.registry.get(entityId);
		if (!entry) return;
		this.log.info?.(`ioFusion: released ${entityId} (${entry.id}) without a release from the browser`);
		const writes = serviceToWrites(entry, entry.domain, 'turn_off', {}, undefined, (iobId) => this.states.get(iobId)?.val) || [];
		for (const w of writes) {
			Promise.resolve(this.iob.setState(w.id, w.val)).catch((error) => this.log.error?.(`ioFusion: ${error?.message || error}`));
		}
	}

	config() {
		return {
			latitude: this.haConfig.latitude ?? 0,
			longitude: this.haConfig.longitude ?? 0,
			elevation: 0,
			radius: 100,
			unit_system: { length: 'km', mass: 'g', temperature: '°C', volume: 'L', pressure: 'hPa', wind_speed: 'km/h', accumulated_precipitation: 'mm' },
			location_name: 'ioBroker',
			time_zone: this.haConfig.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone,
			language: this.haConfig.language || 'de',
			currency: 'EUR',
			country: null,
			config_dir: '/',
			allowlist_external_dirs: [],
			allowlist_external_urls: [],
			components: ['light', 'switch', 'sensor', 'binary_sensor', 'button', 'climate', 'cover', 'media_player', 'input_text', 'camera', 'websocket_api'],
			version: HA_VERSION,
			state: 'RUNNING',
			safe_mode: false,
			recovery_mode: false,
			external_url: null,
			internal_url: null
		};
	}

	services() {
		const svc = (...names) => Object.fromEntries(names.map((n) => [n, { name: n, description: '', fields: {} }]));
		return {
			switch: svc('turn_on', 'turn_off', 'toggle'),
			input_text: svc('set_value'),
			light: svc('turn_on', 'turn_off', 'toggle'),
			homeassistant: svc('toggle', 'turn_on', 'turn_off'),
			button: svc('press'),
			persistent_notification: svc('dismiss'),
			climate: svc('set_temperature', 'set_hvac_mode'),
			media_player: svc('toggle', 'turn_on', 'turn_off', 'media_play', 'media_pause', 'media_stop', 'media_play_pause', 'media_next_track', 'media_previous_track', 'volume_set', 'volume_up', 'volume_down'),
			cover: svc('open_cover', 'close_cover', 'stop_cover', 'set_cover_position', 'set_cover_tilt_position', 'toggle')
		};
	}
}

module.exports = { Bridge, HA_VERSION };
