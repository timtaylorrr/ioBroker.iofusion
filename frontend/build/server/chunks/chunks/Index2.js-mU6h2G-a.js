import { a1 as store_get, a2 as attr_style, a3 as stringify, X as ensure_array_like, a6 as attr, a9 as attr_class, a4 as unsubscribe_stores, N as derived, $ as escape_html, a5 as html, Y as await_block, U as writable, a0 as store_set, Z as spread_props, aa as get } from './server2.js-3CCBNf-F.js';
import { u as itemHeight, j as editMode, m as motion, w as states, o as lang, x as getName, z as timer, A as isDisplayOnlyDomain, B as templates, p as getDomain } from './Stores.js-CWvlysY_.js';
import { o as onDestroy } from './index-server2.js-dcuzgjTu.js';
import './sortable.js-Cx-MuqM8.js';
import { I as Icon, l as loadIcon } from './Icon.js-WGuGVXqb.js';
import { S as StateLogic } from './StateLogic.js-BH2j7McT.js';
import './marked.esm.js-CegTtKpz.js';
import './Modals.js-BY7D36NX.js';
import './js-yaml.js-BMpLS0W5.js';
import './routing.js-DHi-aafC.js';
import './server.js-DiHwXqKh.js';
import './internal2.js-7AYfb6Db.js';
import { L as Loader } from './Loader.js-Ci4ZdgQI.js';
import './rolldown-runtime.js-DkXggAHL.js';
import 'node:module';
import './events.js-B96EXmHB.js';

// src/lib/Main/ResizeHandle.svelte
function ResizeHandle($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { item } = $$props;
		if (store_get($$store_subs ??= {}, "$editMode", editMode) && item?.type && item.type !== "chips") {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="handle svelte-1r3ejir" role="slider" aria-label="Größe ändern"${attr("aria-valuenow", item?.tile_cols ?? 0)} tabindex="-1" title="Ziehen, um die Größe zu ändern"><svg viewBox="0 0 10 10" width="100%" height="100%" aria-hidden="true" class="svelte-1r3ejir"><path d="M9 3 L3 9 M9 6 L6 9" stroke="currentColor" stroke-width="1.2" fill="none"></path></svg> `);
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Tiles/definitions.ts
var vent = (name) => `sensor.0_userdata_0_l_ftung_ist_${name}`;
var solar = (name) => `sensor.solaredge_modbus_0_${name}`;
var stiebel = (name) => `sensor.stiebel_isg_0_info_anlage_${name}`;
var morning = (day) => `input_text.0_userdata_0_w_rmepumpe_warmwasser_morgenzeit_${day}`;
var TILES = {
	ventilation: {
		label: "Lüftung",
		description: "Lüfterrad mit Stufe, Luftströmen, Leistung und Filter",
		icon: "mdi:fan",
		fields: [
			{
				key: "stage",
				label: "Lüftungsstufe",
				default: vent("stufe")
			},
			{
				key: "outdoor_temp",
				label: "Außenluft Temperatur",
				default: vent("aussentemperatur")
			},
			{
				key: "outdoor_humidity",
				label: "Außenluft Feuchte",
				default: vent("aussenfeuchte")
			},
			{
				key: "supply_temp",
				label: "Zuluft Temperatur",
				default: vent("zulufttemperatur")
			},
			{
				key: "extract_temp",
				label: "Abluft Temperatur",
				default: vent("ablufttemperatur")
			},
			{
				key: "extract_humidity",
				label: "Abluft Feuchte",
				default: vent("abluftfeuchte")
			},
			{
				key: "exhaust_temp",
				label: "Fortluft Temperatur",
				default: "sensor.mqtt_0_l_ftungsungsanalge_sensor_exhaust_air_temperature"
			},
			{
				key: "power",
				label: "Leistungsaufnahme",
				default: vent("leistung")
			},
			{
				key: "filter_days",
				label: "Filter Resttage",
				default: vent("filtertage")
			}
		]
	},
	energy_flow: {
		label: "Energiefluss",
		description: "PV, Netz, Haus und Batterie mit Flussrichtung",
		icon: "mdi:solar-power",
		fields: [
			{
				key: "ac_power",
				label: "Wechselrichter Leistung (AC)",
				default: solar("ac_i_ac_power")
			},
			{
				key: "dc_power",
				label: "Wechselrichter Leistung (DC)",
				default: solar("dc_i_dc_power")
			},
			{
				key: "grid_power",
				label: "Netzzähler Leistung",
				default: solar("meter_1_m_ac_power")
			},
			{
				key: "battery_power",
				label: "Batterie Leistung",
				default: solar("battery_instantaneous_power")
			},
			{
				key: "battery_level",
				label: "Batterie Ladestand",
				default: solar("battery_soe")
			}
		]
	},
	heat_pump: {
		label: "Wärmepumpe",
		description: "Warmwasser, Vorlauf, Rücklauf, Außentemperatur und Betrieb",
		icon: "mdi:heat-pump-outline",
		fields: [
			{
				key: "water_temp",
				label: "Warmwasser Ist",
				default: stiebel("warmwasser_isttemperatur")
			},
			{
				key: "water_target",
				label: "Warmwasser Soll",
				default: stiebel("warmwasser_solltemperatur")
			},
			{
				key: "outdoor_temp",
				label: "Außentemperatur",
				default: stiebel("heizung_aussentemperatur")
			},
			{
				key: "flow_temp",
				label: "Vorlauf",
				default: stiebel("heizung_vorlaufisttemperatur")
			},
			{
				key: "return_temp",
				label: "Rücklauf",
				default: stiebel("heizung_ruecklaufisttemperatur")
			},
			{
				key: "buffer_temp",
				label: "Puffer",
				default: stiebel("heizung_pufferisttemperatur")
			},
			{
				key: "status",
				label: "Betriebsstatus (Statuswort)",
				default: "sensor.modbus_2_inputregisters_32501_betriebsstatus"
			},
			{
				key: "power",
				label: "Leistungsaufnahme"
			}
		]
	},
	schedule: {
		label: "Warmwasser-Zeitplan",
		description: "Morgenzeit je Wochentag direkt ändern",
		icon: "mdi:calendar-clock",
		fields: [
			{
				key: "mon",
				label: "Montag",
				default: morning("1_montag")
			},
			{
				key: "tue",
				label: "Dienstag",
				default: morning("2_dienstag")
			},
			{
				key: "wed",
				label: "Mittwoch",
				default: morning("3_mittwoch")
			},
			{
				key: "thu",
				label: "Donnerstag",
				default: morning("4_donnerstag")
			},
			{
				key: "fri",
				label: "Freitag",
				default: morning("5_freitag")
			},
			{
				key: "sat",
				label: "Samstag",
				default: morning("6_samstag")
			},
			{
				key: "sun",
				label: "Sonntag",
				default: morning("7_sonntag")
			}
		]
	}
};
TILES.values = {
	label: "Mehrere Werte",
	description: "Zwei oder drei Werte nebeneinander, z. B. Ist und Ziel",
	icon: "mdi:water-thermometer",
	fields: [
		{
			key: "v1",
			label: "Wert 1",
			default: stiebel("warmwasser_isttemperatur")
		},
		{
			key: "v2",
			label: "Wert 2",
			default: stiebel("warmwasser_solltemperatur")
		},
		{
			key: "v3",
			label: "Wert 3"
		}
	]
};
TILES.chips = {
	label: "Info-Zeile",
	description: "Kleine Infos in einer Zeile: Anwesenheit, Temperatur, Müllabfuhr",
	icon: "mdi:dots-horizontal-circle-outline",
	fields: [
		{
			key: "presence",
			label: "Anwesenheit"
		},
		{
			key: "outdoor",
			label: "Außentemperatur",
			default: stiebel("heizung_aussentemperatur")
		},
		{
			key: "trash",
			label: "Nächste Müllabfuhr",
			default: "sensor.trashschedule_0_next_typestext"
		},
		{
			key: "trash_days",
			label: "Tage bis zur Abholung",
			default: "sensor.trashschedule_0_next_daysleft"
		},
		{
			key: "extra",
			label: "Weiterer Wert"
		}
	]
};
var isTile = (type) => typeof type === "string" && Object.hasOwn(TILES, type);
/** grid placement of an item inside a section */
function gridSpan(type, size) {
	if (type === "chips") return {
		column: 4,
		row: 1
	};
	if (isTile(type)) return {
		column: size === "large" ? 3 : size === "small" ? 1 : 2,
		row: 1
	};
	if (type === "button" && size === "wide") return {
		column: 2,
		row: 1
	};
	if (type === "button" && size === "large") return {
		column: 2,
		row: 2
	};
	return {
		column: 1,
		row: 1
	};
}
/** alignment of the tiles inside a section (justify-content of the grid) */
var ALIGN_CSS = {
	"": "start",
	start: "start",
	center: "center",
	end: "end",
	between: "space-between"
};
/** height of a tile that spans `rows` grid rows (one row is about 3.85rem, gap 0.4rem) */
function rowsToRem(rows) {
	return `calc(${rows} * 3.85rem + ${rows - 1} * 0.4rem)`;
}
// src/lib/Components/ComputeIcon.svelte
function ComputeIcon($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { entity_id, getIconString = void 0, skipEntityPicture = void 0, size = void 0, oniconString = void 0 } = $$props;
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
// src/lib/Main/Button.svelte
function Button($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { demo = void 0, sel, sectionName = void 0, displayOnly = false } = $$props;
		let entity_id = derived(() => demo || sel?.entity_id);
		let template = derived(() => store_get($$store_subs ??= {}, "$templates", templates)?.[sel?.id]);
		let icon = derived(() => sel?.template?.icon && template()?.icon?.output || sel?.icon);
		let color = derived(() => sel?.template?.color && template()?.color?.output || sel?.color);
		let marquee = derived(() => sel?.marquee);
		let entity = void 0;
		let statusEntity = derived(() => sel?.status_entity_id ? store_get($$store_subs ??= {}, "$states", states)?.[sel.status_entity_id] : void 0);
		let contentWidth = 0;
		let stateOn = false;
		let isSliding = false;
		let isDisplayOnly = derived(() => displayOnly === true || (sel?.displayOnly ?? isDisplayOnlyDomain(entity_id())));
		let isLightWithBrightness = derived(() => getDomain(entity_id()) === "light" && false);
		/**
		* Observes changes in the `last_updated` property of an entity.
		* When the `last_updated` property changes:
		*
		* - Updates `entity` with the new state from `$states`
		* - Resets the `loading` state to `false`
		* - Clears any pending loading or reset timeouts
		*/
		let attributes = derived(() => void 0);
		let iconColor = derived(() => color() ? color() : attributes()?.hs_color ? `hsl(${attributes()?.hs_color}%, 50%)` : "rgb(75, 166, 237)");
		let image = derived(() => icon()?.includes("."));
		/** own text for on / off, only when the state is known */
		let customState = derived(() => {
			const text = sel?.state_off_text;
			if (!text) return void 0;
			const current = statusEntity() || entity;
			if (!current || ["unavailable", "unknown"].includes(current.state)) return void 0;
			return text;
		});
		let variant = derived(() => sel?.variant ?? "auto");
		let isCover = derived(() => typeof entity_id() === "string" && entity_id().startsWith("cover.") && (variant() === "auto" || variant() === "blind" || variant() === "blind_tilt"));
		let isDimmer = derived(() => typeof entity_id() === "string" && entity_id().startsWith("light.") && variant() === "dimmer");
		let hasCtrl = derived(() => isCover() || isDimmer());
		let hasTilt = derived(() => isCover() && (variant() === "auto" || variant() === "blind_tilt") && ((store_get($$store_subs ??= {}, "$states", states)?.[entity_id()]?.attributes?.supported_features ?? 0) & 128) !== 0);
		let tiltValue = derived(() => Math.round(Number(store_get($$store_subs ??= {}, "$states", states)?.[entity_id()]?.attributes?.current_tilt_position ?? 50)));
		let dimValue = derived(() => store_get($$store_subs ??= {}, "$states", states)?.[entity_id()]?.state === "on" ? Math.round(Number(store_get($$store_subs ??= {}, "$states", states)?.[entity_id()]?.attributes?.brightness ?? 255) / 255 * 100) : 0);
		onDestroy(() => {
			holdEnd();
		});
		let holdSeconds = derived(() => !isDisplayOnly() && Number(sel?.hold_seconds) > 0 ? Number(sel.hold_seconds) : 0);
		let holdPhase = "idle";
		let holdTimer;
		function holdEnd() {
			clearTimeout(holdTimer);
			holdPhase = "idle";
			return;
		}
		$$renderer.push(`<div${attr_class("container svelte-4ux4m1", void 0, { "has-cover": hasCtrl() && !store_get($$store_subs ??= {}, "$editMode", editMode) })}${attr("data-size", sel?.tile_size)}${attr("data-state", stateOn)}${attr("data-display-only", isDisplayOnly())} tabindex="-1"${attr_style(!store_get($$store_subs ??= {}, "$editMode", editMode) && !isDisplayOnly() ? "cursor: pointer;" : isDisplayOnly() ? "cursor: default;" : "", {
			"min-height": `${stringify(sel?.tile_size === "large" ? store_get($$store_subs ??= {}, "$itemHeight", itemHeight) * 2 + 6.4 : sel?.tile_size === "small" ? store_get($$store_subs ??= {}, "$itemHeight", itemHeight) * .75 : store_get($$store_subs ??= {}, "$itemHeight", itemHeight))}px`,
			"touch-action": holdSeconds() && !store_get($$store_subs ??= {}, "$editMode", editMode) ? "none" : void 0
		})}>`);
		if (holdPhase !== "idle") {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div${attr_class("hold-fill svelte-4ux4m1", void 0, { "active": holdPhase === "active" })}${attr_style("", { "animation-duration": `${stringify(holdSeconds())}s` })}></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="left svelte-4ux4m1" role="button"${attr("tabindex", isDisplayOnly() ? -1 : 0)}><div${attr_class("icon svelte-4ux4m1", void 0, { "image": image() })}${attr("data-state", stateOn)}${attr("data-display-only", isDisplayOnly())}${attr_style("", {
			"--icon-color": iconColor(),
			"background-color": !isDisplayOnly() && sel?.template?.color && template()?.color?.output ? template()?.color?.output : void 0,
			"background-image": !icon() && attributes()?.entity_picture ? `url(${attributes()?.entity_picture})` : image() && icon() ? `url(${icon()})` : "none"
		})}>`);
		if (image() || !icon() && attributes()?.entity_picture) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(` `);
		} else if (icon()) {
			$$renderer.push("<!--[2-->");
			await_block($$renderer, loadIcon(icon()), () => {
				Icon($$renderer, {
					icon: "ooui:help-ltr",
					height: "none",
					width: "100%"
				});
			}, (resolvedIcon) => {
				Icon($$renderer, {
					icon: resolvedIcon,
					height: "none",
					width: "100%"
				});
			});
			$$renderer.push(`<!--]-->`);
		} else if (entity_id()) {
			$$renderer.push("<!--[3-->");
			ComputeIcon($$renderer, { entity_id: entity_id() });
		} else {
			$$renderer.push("<!--[-1-->");
			Icon($$renderer, {
				icon: "ooui:help-ltr",
				height: "none",
				width: "100%"
			});
		}
		$$renderer.push(`<!--]--></div></div> <div${attr_class("right svelte-4ux4m1", void 0, { "sliding": isSliding })} role="button"${attr("tabindex", isDisplayOnly() ? -1 : 0)}${attr("aria-pressed", stateOn)}><div class="name svelte-4ux4m1"${attr("data-state", stateOn)}${attr("data-display-only", isDisplayOnly())}>${html(sel?.template?.name && template()?.name?.output || getName(sel, entity, sectionName) || store_get($$store_subs ??= {}, "$lang", lang)("unknown"))}</div>  <div class="state svelte-4ux4m1"${attr("data-state", stateOn)}${attr("data-display-only", isDisplayOnly())}>`);
		if (marquee()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div style="width: min-content;">`);
			if (sel?.state || customState() || sel?.template?.state && template()?.state?.output) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`${html(sel?.state || customState() || template()?.state?.output)}`);
			} else if (sel?.template?.set_state && template()?.set_state?.output) {
				$$renderer.push("<!--[1-->");
				$$renderer.push(`${html(sel?.template?.set_state && store_get($$store_subs ??= {}, "$lang", lang)(template()?.set_state?.output))}`);
			} else {
				$$renderer.push("<!--[-1-->");
				StateLogic($$renderer, {
					entity_id: entity_id(),
					selected: sel,
					contentWidth
				});
			}
			$$renderer.push(`<!--]--></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<div style="overflow: hidden; text-overflow: ellipsis;">`);
			if (sel?.state || customState() || sel?.template?.state && template()?.state?.output) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`${html(sel?.state || customState() || template()?.state?.output)}`);
			} else if (sel?.template?.set_state && template()?.set_state?.output) {
				$$renderer.push("<!--[1-->");
				$$renderer.push(`${html(sel?.template?.set_state && store_get($$store_subs ??= {}, "$lang", lang)(template()?.set_state?.output))}`);
			} else {
				$$renderer.push("<!--[-1-->");
				StateLogic($$renderer, {
					entity_id: entity_id(),
					selected: sel,
					contentWidth
				});
			}
			$$renderer.push(`<!--]--></div>`);
		}
		$$renderer.push(`<!--]--></div></div> `);
		if (isDimmer() && !store_get($$store_subs ??= {}, "$editMode", editMode)) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="cover-ctrl svelte-4ux4m1"><button type="button" aria-label="Ein/Aus" class="svelte-4ux4m1">`);
			Icon($$renderer, {
				icon: "mdi:power",
				height: "1.3rem",
				width: "1.3rem"
			});
			$$renderer.push(`<!----></button></div> <div class="tilt svelte-4ux4m1"><span>Helligkeit</span> <input type="range" min="0" max="100" step="5"${attr("value", dimValue())} aria-label="Helligkeit" class="svelte-4ux4m1"/></div>`);
		} else if (isCover() && !store_get($$store_subs ??= {}, "$editMode", editMode)) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<div class="cover-ctrl svelte-4ux4m1"><button type="button" aria-label="Auf" class="svelte-4ux4m1">`);
			Icon($$renderer, {
				icon: "mdi:arrow-up",
				height: "1.3rem",
				width: "1.3rem"
			});
			$$renderer.push(`<!----></button> <button type="button" aria-label="Stopp" class="svelte-4ux4m1">`);
			Icon($$renderer, {
				icon: "mdi:stop",
				height: "1.3rem",
				width: "1.3rem"
			});
			$$renderer.push(`<!----></button> <button type="button" aria-label="Ab" class="svelte-4ux4m1">`);
			Icon($$renderer, {
				icon: "mdi:arrow-down",
				height: "1.3rem",
				width: "1.3rem"
			});
			$$renderer.push(`<!----></button></div> `);
			if (hasTilt()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="tilt svelte-4ux4m1"><span>Lamellen</span> <input type="range" min="0" max="100" step="5"${attr("value", tiltValue())} aria-label="Lamellen" class="svelte-4ux4m1"/></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (isLightWithBrightness() && false);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Main/ConditionalMedia.svelte
function ConditionalMedia($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { sel, demo = void 0 } = $$props;
		let contentWidth = 0;
		let backgroundImage = void 0;
		let pauseExpired = false;
		let remaining = void 0;
		let entity = derived(() => store_get($$store_subs ??= {}, "$states", states)?.[demo || sel?.entity_id]);
		let entity_data = derived(() => entity()?.attributes?.data?.[1]);
		let timeout = derived(() => sel?.timeout ?? 900);
		let current_media_player = derived(() => getCurrent(sel?.media_players, store_get($$store_subs ??= {}, "$states", states), pauseExpired, timeout()));
		let currentEntityId = derived(() => current_media_player()?.entity_id);
		let currentState = derived(() => current_media_player()?.state);
		let currentAttr = derived(() => current_media_player()?.attributes);
		let media_artist = derived(() => currentAttr()?.media_artist);
		let media_title = derived(() => currentAttr()?.media_title);
		let active = derived(() => currentState() === "playing" || currentState() === "paused" && true);
		function getCurrent(media_players, states, pauseExpired, timeout) {
			if (!media_players) return void 0;
			const list = media_players?.map(({ entity_id }) => states?.[entity_id])?.filter((entity) => entity)?.sort((a, b) => new Date(b?.last_changed).getTime() - new Date(a?.last_changed).getTime());
			if (list?.length === 0) return void 0;
			const last_changed = list?.[0];
			if (timeout === 0) return list?.find((entity) => entity?.state === "playing");
			if (last_changed?.state === "playing") return last_changed;
			if (last_changed?.state === "paused") {
				if (currentState() === "playing") return list?.find((entity) => entity?.entity_id === currentEntityId());
				return last_changed;
			}
			return list?.find((entity) => entity?.state === "playing");
		}
		$$renderer.push(`<div data-exclude-drag-modal="" tabindex="0" role="button" class="container svelte-a6vujt"${attr_style("", {
			"background-image": backgroundImage,
			height: `calc(${stringify(store_get($$store_subs ??= {}, "$itemHeight", itemHeight))}px * 4 + 0.4rem * 3)`,
			cursor: store_get($$store_subs ??= {}, "$editMode", editMode) || !active() ? "unset" : "pointer"
		})}><div class="overlay-icon svelte-a6vujt">`);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> `);
		if (sel?.show_timeout && !store_get($$store_subs ??= {}, "$editMode", editMode) && remaining);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="background svelte-a6vujt"${attr_style("", {
			"background-color": "none",
			"backdrop-filter": "none",
			"-webkit-backdrop-filter": "none"
		})}><div class="left svelte-a6vujt"><div class="icon svelte-a6vujt">`);
		if (active()) {
			$$renderer.push("<!--[0-->");
			if (currentAttr()?.icon) {
				$$renderer.push("<!--[0-->");
				Icon($$renderer, {
					icon: currentAttr()?.icon,
					height: "auto",
					width: "100%"
				});
			} else if (current_media_player()) {
				$$renderer.push("<!--[1-->");
				ComputeIcon($$renderer, {
					entity_id: current_media_player()?.entity_id,
					skipEntityPicture: true
				});
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		} else if (sel?.icon || entity()?.attributes?.icon) {
			$$renderer.push("<!--[1-->");
			Icon($$renderer, {
				icon: sel?.icon || entity()?.attributes?.icon,
				height: "auto",
				width: "100%"
			});
		} else if (sel?.entity_id) {
			$$renderer.push("<!--[2-->");
			ComputeIcon($$renderer, {
				entity_id: sel?.entity_id,
				skipEntityPicture: true
			});
		} else {
			$$renderer.push("<!--[-1-->");
			Icon($$renderer, {
				icon: "ooui:help-ltr",
				height: "auto",
				width: "100%"
			});
		}
		$$renderer.push(`<!--]--></div></div> <div class="right svelte-a6vujt">`);
		if (active()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="name svelte-a6vujt">${escape_html(getName(void 0, current_media_player()))}</div> <div class="state svelte-a6vujt"><div class="measure svelte-a6vujt">`);
			if (media_artist() && media_title()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`${escape_html(media_artist())} - ${escape_html(media_title())}`);
			} else if (media_artist() && !media_title()) {
				$$renderer.push("<!--[1-->");
				$$renderer.push(`${escape_html(media_artist())}`);
			} else if (!media_artist() && media_title()) {
				$$renderer.push("<!--[2-->");
				$$renderer.push(`${escape_html(media_title())}`);
			} else {
				$$renderer.push("<!--[-1-->");
				StateLogic($$renderer, {
					entity_id: current_media_player()?.entity_id,
					selected: void 0
				});
			}
			$$renderer.push(`<!--]--></div> <div style="overflow: hidden; text-overflow: ellipsis;">`);
			if (sel?.marquee === true && contentWidth);
			else {
				$$renderer.push("<!--[-1-->");
				if (media_artist() && media_title()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`${escape_html(media_artist())} - ${escape_html(media_title())}`);
				} else if (media_artist() && !media_title()) {
					$$renderer.push("<!--[1-->");
					$$renderer.push(`${escape_html(media_artist())}`);
				} else if (!media_artist() && media_title()) {
					$$renderer.push("<!--[2-->");
					$$renderer.push(`${escape_html(media_title())}`);
				} else {
					$$renderer.push("<!--[-1-->");
					StateLogic($$renderer, {
						entity_id: current_media_player()?.entity_id,
						selected: void 0
					});
				}
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--></div></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<div class="name svelte-a6vujt">${escape_html(sel?.name || getName(void 0, entity()) || store_get($$store_subs ??= {}, "$lang", lang)("nothing_playing"))}</div> <div class="state svelte-a6vujt"><div class="measure svelte-a6vujt">`);
			if (entity_data()?.title) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`${escape_html(entity_data()?.title)} `);
				if (entity_data()?.aired) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`(${escape_html(entity_data()?.aired?.split("-")?.[0])})`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			} else {
				$$renderer.push("<!--[-1-->");
				StateLogic($$renderer, {
					entity_id: sel?.entity_id,
					selected: sel
				});
			}
			$$renderer.push(`<!--]--></div> <div style="overflow: hidden; text-overflow: ellipsis;">`);
			if (sel?.marquee === true && contentWidth);
			else {
				$$renderer.push("<!--[-1-->");
				if (entity_data()?.title) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`${escape_html(entity_data()?.title)} `);
					if (entity_data()?.aired) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`(${escape_html(entity_data()?.aired?.split("-")?.[0])})`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				} else {
					$$renderer.push("<!--[-1-->");
					StateLogic($$renderer, {
						entity_id: sel?.entity_id,
						selected: sel
					});
				}
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--></div></div>`);
		}
		$$renderer.push(`<!--]--></div></div></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Main/PictureElements.svelte
function PictureElements($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { sel } = $$props;
		/**
		* Konva cleanup on destroy
		*/
		onDestroy(() => {});
		$$renderer.push(`<div class="svelte-1j3vx22"${attr_style("", {
			cursor: store_get($$store_subs ??= {}, "$editMode", editMode) ? "unset" : "default",
			height: `calc(${stringify(store_get($$store_subs ??= {}, "$itemHeight", itemHeight))}px * 4 + 0.4rem * 3)`,
			"background-color": !sel?.elements?.length ? "var(--theme-button-background-color-off)" : "transparent"
		})}></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Main/Camera.svelte
function Camera($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { sel, demo = void 0, responsive, muted, controls, allowEditStream = false } = $$props;
		const debug = false;
		let loaderVisible = true;
		let stream_url = void 0;
		let attachVideo = false;
		let entity = derived(() => demo && store_get($$store_subs ??= {}, "$states", states)?.[demo] || (sel?.entity_id ? store_get($$store_subs ??= {}, "$states", states)?.[sel?.entity_id] : void 0));
		let frontend_stream_type = derived(() => entity()?.attributes?.frontend_stream_type);
		let effective_stream_type = derived(frontend_stream_type);
		let size = derived(() => sel?.size === "contain" ? "contain" : "cover");
		let cameraProps = derived(() => ({
			entity: entity(),
			sel,
			size: size(),
			responsive,
			muted,
			effective_stream_type: effective_stream_type(),
			allowEditStream
		}));
		/**
		* tame reactivity
		*/
		const entity_id = writable(sel?.entity_id);
		writable(sel?.stream);
		entity_id.subscribe((value) => {
			store_set(entity_id, value);
			attachVideo = false;
		});
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<button${attr_class("svelte-w6sf8s", void 0, { "card": !responsive })}${attr_style("", {
				"background-size": size(),
				cursor: store_get($$store_subs ??= {}, "$editMode", editMode) || responsive ? "unset" : "pointer",
				height: responsive ? "100%" : `calc(${store_get($$store_subs ??= {}, "$itemHeight", itemHeight)}px * 4 + 0.4rem * 3)`,
				width: responsive ? "100%" : "calc(14.5rem * 2 + 0.4rem)"
			})}>`);
			if (loaderVisible && !store_get($$store_subs ??= {}, "$editMode", editMode)) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="loader svelte-w6sf8s"><div class="svelte-w6sf8s">`);
				Loader($$renderer);
				$$renderer.push(`<!----></div></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (effective_stream_type() === "hls") {
				$$renderer.push("<!--[0-->");
				await_block($$renderer, import('./HLS.js-BV-_ZMd7.js'), () => {}, (HLS) => {
					if (HLS.default) {
						$$renderer.push("<!--[-->");
						HLS.default($$renderer, spread_props([cameraProps(), {
							attachVideo,
							controls,
							debug,
							get stream_url() {
								return stream_url;
							},
							set stream_url($$value) {
								stream_url = $$value;
								$$settled = false;
							},
							get loaderVisible() {
								return loaderVisible;
							},
							set loaderVisible($$value) {
								loaderVisible = $$value;
								$$settled = false;
							}
						}]));
						$$renderer.push("<!--]-->");
					} else {
						$$renderer.push("<!--[!-->");
						$$renderer.push("<!--]-->");
					}
				});
				$$renderer.push(`<!--]-->`);
			} else if (effective_stream_type() === "web_rtc") {
				$$renderer.push("<!--[1-->");
				await_block($$renderer, import('./WebRTC.js-CvW5ARIN.js'), () => {}, (WebRTC) => {
					if (WebRTC.default) {
						$$renderer.push("<!--[-->");
						WebRTC.default($$renderer, spread_props([cameraProps(), {
							attachVideo,
							controls,
							debug,
							get stream_url() {
								return stream_url;
							},
							set stream_url($$value) {
								stream_url = $$value;
								$$settled = false;
							},
							get loaderVisible() {
								return loaderVisible;
							},
							set loaderVisible($$value) {
								loaderVisible = $$value;
								$$settled = false;
							}
						}]));
						$$renderer.push("<!--]-->");
					} else {
						$$renderer.push("<!--[!-->");
						$$renderer.push("<!--]-->");
					}
				});
				$$renderer.push(`<!--]-->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			await_block($$renderer, import('./Proxy.js-B85JaD3R.js'), () => {}, (Proxy) => {
				if (Proxy.default) {
					$$renderer.push("<!--[-->");
					Proxy.default($$renderer, spread_props([cameraProps(), {
						stream_url,
						get loaderVisible() {
							return loaderVisible;
						},
						set loaderVisible($$value) {
							loaderVisible = $$value;
							$$settled = false;
						}
					}]));
					$$renderer.push("<!--]-->");
				} else {
					$$renderer.push("<!--[!-->");
					$$renderer.push("<!--]-->");
				}
			});
			$$renderer.push(`<!--]--> `);
			if (muted && !responsive && sel?.hide_overlay !== true) {
				$$renderer.push("<!--[0-->");
				await_block($$renderer, import('./Info.js-C3-e86QD.js'), () => {}, (Info) => {
					if (Info.default) {
						$$renderer.push("<!--[-->");
						Info.default($$renderer, {
							sel,
							entity: entity()
						});
						$$renderer.push("<!--]-->");
					} else {
						$$renderer.push("<!--[!-->");
						$$renderer.push("<!--]-->");
					}
				});
				$$renderer.push(`<!--]-->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></button>`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Main/Configure.svelte
function Configure($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { sel } = $$props;
		onDestroy(() => {
		});
		$$renderer.push(`<div role="button" tabindex="0" class="svelte-who3mt"${attr_style("", {
			"min-height": `${stringify(store_get($$store_subs ??= {}, "$itemHeight", itemHeight))}px`,
			cursor: store_get($$store_subs ??= {}, "$editMode", editMode) ? "unset" : "pointer"
		})}></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Main/Empty.svelte
function Empty($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		$$renderer.push(`<div class="container svelte-1q8s9bk" role="button" tabindex="0"${attr_style("", {
			height: `${stringify(store_get($$store_subs ??= {}, "$itemHeight", itemHeight))}px`,
			opacity: store_get($$store_subs ??= {}, "$editMode", editMode) ? "1" : "0",
			transition: `opacity ${stringify(store_get($$store_subs ??= {}, "$motion", motion))}ms ease`
		})}></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Main/DaysSince.svelte
function DaysSince($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { sel} = $$props;
		let icon = derived(() => sel?.icon || "mdi:calendar-clock");
		let name = derived(() => sel?.name || "Days Since");
		let color = derived(() => sel?.color || "rgb(75, 166, 237)");
		let entity_id = derived(() => sel?.entity_id);
		let entityState = derived(() => entity_id() ? store_get($$store_subs ??= {}, "$states", states)?.[entity_id()] : void 0);
		let last_reset = derived(() => entityState()?.state);
		let daysSince = derived(() => calculateDaysSince(last_reset(), store_get($$store_subs ??= {}, "$timer", timer)));
		function calculateDaysSince(lastReset, currentTime) {
			if (!lastReset) return 0;
			const resetDate = new Date(lastReset);
			const diffTime = Math.abs(currentTime.getTime() - resetDate.getTime());
			return Math.floor(diffTime / 864e5);
		}
		let image = derived(() => icon()?.includes("."));
		$$renderer.push(`<div class="container svelte-uysgzq" tabindex="-1" role="button"${attr_style("", {
			cursor: !store_get($$store_subs ??= {}, "$editMode", editMode) ? "pointer" : "",
			"min-height": `${stringify(store_get($$store_subs ??= {}, "$itemHeight", itemHeight))}px`
		})}><div class="left svelte-uysgzq"><div${attr_class("icon svelte-uysgzq", void 0, { "image": image() })}${attr_style("", {
			"--icon-color": color(),
			"background-color": color(),
			"background-image": image() && icon() ? `url(${icon()})` : "none"
		})}>`);
		if (image()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(` `);
		} else if (icon()) {
			$$renderer.push("<!--[1-->");
			await_block($$renderer, loadIcon(icon()), () => {
				Icon($$renderer, {
					icon: "mdi:calendar-clock",
					height: "none",
					width: "100%"
				});
			}, (resolvedIcon) => {
				Icon($$renderer, {
					icon: resolvedIcon,
					height: "none",
					width: "100%"
				});
			});
			$$renderer.push(`<!--]-->`);
		} else {
			$$renderer.push("<!--[-1-->");
			Icon($$renderer, {
				icon: "mdi:calendar-clock",
				height: "none",
				width: "100%"
			});
		}
		$$renderer.push(`<!--]--></div></div> <div class="right svelte-uysgzq"><div class="name svelte-uysgzq">${escape_html(name())}</div> <div class="state svelte-uysgzq">`);
		if (daysSince() === 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`${escape_html(store_get($$store_subs ??= {}, "$lang", lang)("today") || "Today")}`);
		} else if (daysSince() === 1) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`1 ${escape_html(store_get($$store_subs ??= {}, "$lang", lang)("day") || "day")}`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`${escape_html(daysSince())} ${escape_html(store_get($$store_subs ??= {}, "$lang", lang)("days") || "days")}`);
		}
		$$renderer.push(`<!--]--></div></div></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Main/Entities.svelte
function Entities($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { sel, demo = void 0 } = $$props;
		let entityIds = derived(() => {
			const explicit = sel?.entities?.filter(Boolean) ?? [];
			let matched = [];
			if (sel?.wildcard) {
				const pattern = sel.wildcard.split("*").map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*");
				const regex = new RegExp(`^${pattern}$`);
				matched = Object.keys(store_get($$store_subs ??= {}, "$states", states)).filter((id) => regex.test(id)).sort();
			}
			const combined = [...explicit, ...matched.filter((id) => !explicit.includes(id))];
			return combined.length === 0 && demo ? [demo] : combined;
		});
		$$renderer.push(`<div class="container svelte-1pklh4g" tabindex="-1" role="button"${attr_style("", {
			height: `calc(${stringify(store_get($$store_subs ??= {}, "$itemHeight", itemHeight))}px * 4 + 0.4rem * 3)`,
			cursor: store_get($$store_subs ??= {}, "$editMode", editMode) ? "pointer" : "default"
		})}>`);
		if (sel?.name) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="header svelte-1pklh4g">${escape_html(sel.name)}</div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="rows svelte-1pklh4g"><!--[-->`);
		const each_array = ensure_array_like(entityIds());
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let entity_id = each_array[$$index];
			const entity = store_get($$store_subs ??= {}, "$states", states)?.[entity_id];
			$$renderer.push(`<div class="row svelte-1pklh4g"><div class="icon svelte-1pklh4g">`);
			ComputeIcon($$renderer, {
				entity_id,
				size: "1.3rem"
			});
			$$renderer.push(`<!----></div> <div class="name svelte-1pklh4g">${escape_html(getName(void 0, entity) || entity_id)}</div> <div class="state svelte-1pklh4g">`);
			if (entity) {
				$$renderer.push("<!--[0-->");
				StateLogic($$renderer, {
					entity_id,
					selected: sel
				});
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`${escape_html(store_get($$store_subs ??= {}, "$lang", lang)("unknown"))}`);
			}
			$$renderer.push(`<!--]--></div></div>`);
		}
		$$renderer.push(`<!--]--> `);
		if (!entityIds().length) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="empty svelte-1pklh4g">${escape_html(store_get($$store_subs ??= {}, "$lang", lang)("entities"))}</div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Tiles/logic.ts
var STALE_AFTER_MS = 9e5;
/** numeric value of an entity, undefined if missing, unknown or unavailable */
function num(entity) {
	const raw = entity?.state;
	if (raw === void 0 || raw === null || String(raw).trim() === "") return void 0;
	const value = Number(raw);
	return Number.isFinite(value) ? value : void 0;
}
/** true if even the newest of all values is older than 15 minutes (or there are none) */
function isStale(entities, now) {
	return now - Math.max(0, ...entities.filter((e) => e && e.state !== "unavailable" && e.state !== "unknown").map((e) => Date.parse(e?.last_updated ?? "") || 0)) > STALE_AFTER_MS;
}
/** seconds per turn of the fan wheel; 0 = stands still, undefined = stage unknown */
function fanDuration(stage) {
	if (stage === void 0) return void 0;
	if (stage <= 0) return 0;
	return [
		7,
		4.5,
		2.8
	][Math.min(Math.round(stage), 3) - 1] ?? 7;
}
/** seconds per dot interval on a flow line, undefined = nothing flows */
function flowDuration(watts) {
	if (watts === void 0 || watts < 10) return void 0;
	return Math.round(Math.min(3.5, Math.max(.8, 5.5 - 1.3 * Math.log10(watts))) * 100) / 100;
}
function energyFlows({ ac, dc, meter, battery, hasBattery }) {
	const batt = hasBattery ? battery : 0;
	const pv = dc !== void 0 && batt !== void 0 ? Math.max(0, dc + batt) : void 0;
	const grid = meter !== void 0 ? -meter || 0 : void 0;
	const house = ac !== void 0 && meter !== void 0 ? Math.max(0, ac - meter) : void 0;
	const result = {
		pv,
		grid,
		house,
		battery: batt,
		flows: {}
	};
	if (pv === void 0 || batt === void 0 || grid === void 0 || house === void 0) return result;
	const charge = Math.max(batt, 0);
	const discharge = Math.max(-batt, 0);
	const imported = Math.max(grid, 0);
	const exported = Math.max(-grid, 0);
	const pvBattery = Math.min(pv, charge);
	const gridBattery = Math.min(imported, charge - pvBattery);
	const pvGrid = Math.min(exported, pv - pvBattery);
	const pvHouse = Math.min(pv - pvBattery - pvGrid, house);
	const batteryHouse = Math.min(discharge, house - pvHouse);
	result.flows = {
		pvHouse,
		pvBattery,
		pvGrid,
		batteryHouse,
		gridHouse: Math.min(imported - gridBattery, house - pvHouse - batteryHouse),
		gridBattery
	};
	return result;
}
function formatPower(watts, locale = "de-DE") {
	if (watts === void 0) return "–";
	const abs = Math.abs(watts);
	if (abs >= 1e3) return `${(abs / 1e3).toLocaleString(locale, {
		maximumFractionDigits: 1,
		minimumFractionDigits: 1
	})} kW`;
	return `${Math.round(abs)} W`;
}
function formatNumber(value, unit, digits = 1) {
	if (value === void 0) return "–";
	const text = value.toLocaleString("de-DE", {
		maximumFractionDigits: digits,
		minimumFractionDigits: digits
	});
	return unit === "°" ? `${text}°` : `${text} ${unit}`;
}
/**
* Stiebel ISG status word (modbus register 2501), only the bits the tile shows.
*/
function heatPumpStatus(word) {
	if (word === void 0 || word < 0) return void 0;
	const bit = (n) => (word & 1 << n) !== 0;
	return [
		bit(6) && "Verdichter",
		bit(4) && "Heizen",
		bit(5) && "Warmwasser",
		bit(8) && "Kühlen",
		bit(3) && "Heizstab",
		bit(9) && "Abtauen"
	].filter(Boolean);
}
/** "HH:MM" inside the allowed window, else undefined */
function validTime(value, min = "03:00", max = "15:00") {
	const match = /^(\d{1,2}):([0-5]\d)$/.exec(value.trim());
	if (!match || Number(match[1]) > 23) return void 0;
	const text = `${match[1].padStart(2, "0")}:${match[2]}`;
	return text >= min && text <= max ? text : void 0;
}
/** A missing or unavailable value never triggers a comparison, but counts as "no new data". */
function alertActive(rule, entity, now) {
	if (!rule?.entity || !rule.op) return false;
	const state = entity?.state;
	const known = state !== void 0 && ![
		"unknown",
		"unavailable",
		""
	].includes(state);
	const limit = Number(String(rule.value ?? "").replace(",", "."));
	const hasLimit = String(rule.value ?? "").trim() !== "" && Number.isFinite(limit);
	if (rule.op === "stale") {
		const updated = Date.parse(entity?.last_updated ?? "") || 0;
		const minutes = hasLimit && limit > 0 ? limit : 15;
		return !known || now - updated > minutes * 6e4;
	}
	if (!known) return false;
	if (rule.op === "equals") {
		const wanted = String(rule.value ?? "").trim().toLowerCase();
		if (!wanted) return false;
		return hasLimit && num(entity) !== void 0 ? num(entity) === limit : state.toLowerCase() === wanted;
	}
	const value = num(entity);
	if (value === void 0 || !hasLimit) return false;
	return rule.op === "above" ? value > limit : value < limit;
}
function pickupText(days) {
	if (days === void 0 || days < 0) return "";
	if (days === 0) return "heute";
	return days === 1 ? "morgen" : `in ${days} Tagen`;
}
function presenceText(state) {
	if (state === void 0 || [
		"unknown",
		"unavailable",
		""
	].includes(state)) return void 0;
	if ([
		"on",
		"true",
		"home"
	].includes(state.toLowerCase())) return "Zuhause";
	if ([
		"off",
		"false",
		"not_home"
	].includes(state.toLowerCase())) return "Abwesend";
	return state;
}
/** colour for a temperature: blue at 0 °C and below, through teal and amber to orange at 30 °C and above */
function temperatureColor(value) {
	if (value === void 0) return "rgb(148, 163, 184)";
	const t = Math.min(1, Math.max(0, value / 30));
	return `hsl(${Math.round(215 - t * 190)} 78% 64%)`;
}
// src/lib/Main/Temperatures.svelte
function Temperatures($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		/** Several temperatures with own names, side by side or one below the other */
		let { sel, demo = void 0 } = $$props;
		let horizontal = derived(() => sel?.layout === "row");
		let rows = derived(() => {
			const list = (sel?.temps ?? []).filter((item) => item?.entity_id);
			return (list.length || !demo ? list : [{
				entity_id: demo,
				name: ""
			}]).map((item) => {
				const entity = store_get($$store_subs ??= {}, "$states", states)?.[item.entity_id];
				const value = item.preview ?? num(entity);
				return {
					key: item.entity_id,
					name: item.name || entity?.attributes?.friendly_name || item.entity_id,
					value,
					text: value === void 0 ? "–" : formatNumber(value, "°C"),
					color: temperatureColor(value)
				};
			});
		});
		let heightRows = derived(() => Number(sel?.tile_rows) >= 1 ? Math.round(Number(sel.tile_rows)) : horizontal() ? 2 : Math.max(2, rows().length + (sel?.name ? 1 : 0)));
		$$renderer.push(`<div${attr_class("container svelte-luehoo", void 0, { "horizontal": horizontal() })} tabindex="-1" role="button"${attr_style("", {
			cursor: store_get($$store_subs ??= {}, "$editMode", editMode) ? "pointer" : "default",
			"min-height": `calc(${stringify(store_get($$store_subs ??= {}, "$itemHeight", itemHeight))}px * ${stringify(heightRows())} + 0.4rem * ${stringify(heightRows() - 1)})`
		})}>`);
		if (sel?.name) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="header svelte-luehoo">`);
			Icon($$renderer, {
				icon: "mdi:thermometer",
				width: "1.1rem",
				height: "1.1rem"
			});
			$$renderer.push(`<!---->${escape_html(sel.name)}</div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="items svelte-luehoo"><!--[-->`);
		const each_array = ensure_array_like(rows());
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let row = each_array[$$index];
			$$renderer.push(`<div class="item svelte-luehoo"${attr_style("", { "--accent": row.color })}><span class="name svelte-luehoo">${escape_html(row.name)}</span> <span${attr_class("value svelte-luehoo", void 0, { "unknown": row.value === void 0 })}>${escape_html(row.text)}</span></div>`);
		}
		$$renderer.push(`<!--]--> `);
		if (!rows().length) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="empty svelte-luehoo">${escape_html(store_get($$store_subs ??= {}, "$editMode", editMode) ? "Temperaturen: noch keine ausgewählt" : "")}</div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Main/SpotifyShortcuts.svelte
function SpotifyShortcuts($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { shortcuts = [], entity_id, default_device = void 0, layout = "compact" } = $$props;
		if (shortcuts.length > 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div${attr_class("shortcuts svelte-1w3wmc2", void 0, { "large": layout === "large" })}><!--[-->`);
			const each_array = ensure_array_like(shortcuts);
			for (let i = 0, $$length = each_array.length; i < $$length; i++) {
				let shortcut = each_array[i];
				$$renderer.push(`<button class="shortcut svelte-1w3wmc2"${attr("title", shortcut.name)}>`);
				if (shortcut.image_url) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<img${attr("src", shortcut.image_url)}${attr("alt", shortcut.name)} class="shortcut-image svelte-1w3wmc2"/>`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<div class="shortcut-placeholder svelte-1w3wmc2">`);
					Icon($$renderer, {
						icon: "mdi:play-circle-outline",
						height: "1.2rem"
					});
					$$renderer.push(`<!----></div>`);
				}
				$$renderer.push(`<!--]--> <span class="shortcut-name svelte-1w3wmc2">${escape_html(shortcut.name)}</span></button>`);
			}
			$$renderer.push(`<!--]--></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
// src/lib/Main/SpotifyPlayer.svelte
function SpotifyPlayer($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { sel, sectionName = void 0, large = false } = $$props;
		let entity_id = derived(() => sel?.entity_id);
		let name = derived(() => sel?.name);
		let icon = derived(() => sel?.icon || "mdi:spotify");
		let color = derived(() => sel?.color || "rgb(30, 215, 96)");
		let show_progress = derived(() => sel?.show_progress ?? true);
		let shortcuts = derived(() => sel?.shortcuts ?? []);
		let entity = derived(() => entity_id() ? store_get($$store_subs ??= {}, "$states", states)?.[entity_id()] : void 0);
		let entityState = derived(() => entity()?.state);
		let attributes = derived(() => entity()?.attributes);
		let media_title = derived(() => attributes()?.media_title);
		let media_artist = derived(() => attributes()?.media_artist);
		let media_album_name = derived(() => attributes()?.media_album_name);
		let entity_picture = derived(() => attributes()?.entity_picture);
		let is_playing = derived(() => entityState() === "playing");
		let is_idle = derived(() => entityState() === "idle" || !entity());
		let recentArtwork = [];
		let rotatingImageA = "";
		let rotatingImageB = "";
		let media_duration = derived(() => attributes()?.media_duration);
		let media_position = derived(() => attributes()?.media_position);
		let media_position_updated_at = derived(() => attributes()?.media_position_updated_at);
		let current_position = derived(() => calculatePosition(media_position(), media_position_updated_at(), is_playing(), store_get($$store_subs ??= {}, "$timer", timer)));
		let progress_percent = derived(() => media_duration() && current_position() ? current_position() / media_duration() * 100 : 0);
		function calculatePosition(position, updated_at, playing, currentTime) {
			if (!position || !updated_at) return 0;
			if (!playing) return position;
			const updatedDate = new Date(updated_at);
			const elapsed = position + (currentTime.getTime() - updatedDate.getTime()) / 1e3;
			return media_duration() ? Math.min(elapsed, media_duration()) : elapsed;
		}
		let display_title = derived(() => media_title() || name() || store_get($$store_subs ??= {}, "$lang", lang)("spotify_player") || "Spotify");
		let display_artist = derived(() => media_artist() || (is_idle() ? store_get($$store_subs ??= {}, "$lang", lang)("nothing_playing") || "Idle" : entityState()));
		$$renderer.push(`<div${attr_class("container svelte-gwc6t6", void 0, { "large": large })} tabindex="-1" role="button"${attr_style("", {
			cursor: !store_get($$store_subs ??= {}, "$editMode", editMode) ? "pointer" : "",
			"min-height": large ? void 0 : `${store_get($$store_subs ??= {}, "$itemHeight", itemHeight)}px`,
			height: large ? `calc(${store_get($$store_subs ??= {}, "$itemHeight", itemHeight)}px * 4 + 0.4rem * 3)` : void 0,
			"background-image": large && entity_picture() && is_playing() ? `url(${entity_picture()})` : ""
		})}>`);
		if (entity_picture() && is_playing()) {
			$$renderer.push("<!--[0-->");
			if (!large) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="background-image svelte-gwc6t6"${attr_style("", { "background-image": `url(${stringify(entity_picture())})` })}></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div class="background-overlay svelte-gwc6t6"></div>`);
		} else if (recentArtwork.length > 0 && !is_playing()) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<div class="background-image rotating svelte-gwc6t6"${attr_style("", {
				"background-image": `url(${stringify(rotatingImageA)})`,
				opacity: 1
			})}></div> `);
			if (recentArtwork.length > 1) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="background-image rotating svelte-gwc6t6"${attr_style("", {
					"background-image": `url(${stringify(rotatingImageB)})`,
					opacity: 0
				})}></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div class="background-overlay idle svelte-gwc6t6"></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (large && !is_playing() && shortcuts().length > 0) {
			$$renderer.push("<!--[0-->");
			SpotifyShortcuts($$renderer, {
				shortcuts: shortcuts(),
				entity_id: entity_id(),
				default_device: sel?.default_device,
				layout: "large"
			});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="content svelte-gwc6t6"><div class="left svelte-gwc6t6"><div class="icon svelte-gwc6t6"${attr_style("", {
			"--icon-color": color(),
			"background-color": color()
		})}>`);
		Icon($$renderer, {
			icon: icon(),
			height: "none",
			width: "100%"
		});
		$$renderer.push(`<!----> `);
		if (is_playing()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="playing-indicator svelte-gwc6t6">`);
			Icon($$renderer, {
				icon: "mdi:music-note",
				height: large ? "1.2rem" : "1rem"
			});
			$$renderer.push(`<!----></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div></div> <div class="right svelte-gwc6t6"><div class="name svelte-gwc6t6">${escape_html(display_title())}</div> <div class="state svelte-gwc6t6">${escape_html(display_artist())} `);
		if (large && media_album_name()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`• ${escape_html(media_album_name())}`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> `);
		if (show_progress() && !is_idle() && media_duration() && progress_percent() > 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="progress-container svelte-gwc6t6"><div class="progress-bar svelte-gwc6t6"><div class="progress-fill svelte-gwc6t6"${attr_style("", { width: `${stringify(Math.min(progress_percent(), 100))}%` })}></div></div></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (!large && !is_playing() && shortcuts().length > 0) {
			$$renderer.push("<!--[0-->");
			SpotifyShortcuts($$renderer, {
				shortcuts: shortcuts(),
				entity_id: entity_id(),
				default_device: sel?.default_device,
				layout: "compact"
			});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div></div></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Tiles/AlertFrame.svelte
function AlertFrame($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		/** outline and short text around any tile while its condition is met */
		let { rule, children } = $$props;
		let active = derived(() => alertActive(rule, store_get($$store_subs ??= {}, "$states", states)?.[rule?.entity], store_get($$store_subs ??= {}, "$timer", timer).getTime()));
		let color = derived(() => rule?.color || "rgb(236, 130, 100)");
		$$renderer.push(`<div${attr_class("frame svelte-ha0rm", void 0, { "active": active() })}${attr_style("", { "--alert": color() })}>`);
		children($$renderer);
		$$renderer.push(`<!----> `);
		if (active() && rule?.text) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<span class="hint svelte-ha0rm">${escape_html(rule.text)}</span>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Tiles/TileCard.svelte
function TileCard($$renderer, $$props) {
	/** Mushroom style card: round icon, bold title, second line. Reusable for further tiles. */
	let { icon, title, subtitle, color = "rgb(148, 163, 184)", muted = false, preview = false, children } = $$props;
	$$renderer.push(`<div${attr_class("card svelte-mqgran", void 0, { "preview": preview })}${attr_style("", { "--accent": color })}>`);
	if (!preview) {
		$$renderer.push("<!--[0-->");
		$$renderer.push(`<header class="svelte-mqgran"${attr_style("", { "--tile-color": muted ? "rgb(148, 163, 184)" : color })}><span class="shape svelte-mqgran">`);
		Icon($$renderer, {
			icon,
			width: "1.35rem",
			height: "1.35rem"
		});
		$$renderer.push(`<!----></span> <span class="text svelte-mqgran"><span class="title svelte-mqgran">${escape_html(title)}</span> `);
		if (subtitle) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<span class="subtitle svelte-mqgran">${escape_html(subtitle)}</span>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></span></header>`);
	} else $$renderer.push("<!--[-1-->");
	$$renderer.push(`<!--]--> <div class="body">`);
	children($$renderer);
	$$renderer.push(`<!----></div></div>`);
}
// src/lib/Tiles/Ventilation.svelte
function Ventilation($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { sel, preview = false, card: Card } = $$props;
		let entity = derived(() => (key) => store_get($$store_subs ??= {}, "$states", states)?.[sel?.entities?.[key]]);
		let value = derived(() => (key) => num(entity()(key)));
		let stale = derived(() => isStale(TILES.ventilation.fields.map((f) => entity()(f.key)), store_get($$store_subs ??= {}, "$timer", timer).getTime()));
		let stage = derived(() => stale() ? void 0 : value()("stage"));
		let duration = derived(() => fanDuration(stage()));
		let days = derived(() => stale() ? void 0 : value()("filter_days"));
		const corners = [
			{
				key: "outdoor",
				label: "Außen",
				x: 8,
				y: 0,
				anchor: "start"
			},
			{
				key: "supply",
				label: "Zuluft",
				x: 392,
				y: 0,
				anchor: "end"
			},
			{
				key: "exhaust",
				label: "Fortluft",
				x: 8,
				y: 262,
				anchor: "start"
			},
			{
				key: "extract",
				label: "Abluft",
				x: 392,
				y: 262,
				anchor: "end"
			}
		];
		const arrows = [
			{
				d: "M 56 84 Q 66 124 98 138",
				warm: false
			},
			{
				d: "M 302 138 Q 334 124 344 84",
				warm: false
			},
			{
				d: "M 344 250 Q 334 210 302 196",
				warm: true
			},
			{
				d: "M 98 196 Q 66 210 56 250",
				warm: true
			}
		];
		let subtitle = derived(() => stale() ? "keine Daten" : `${stage() === void 0 ? "Stufe –" : stage() === 0 ? "Aus" : `Stufe ${stage()}`} · ${formatPower(value()("power"))}`);
		const read = (key) => stale() ? void 0 : value()(key);
		if (Card) {
			$$renderer.push("<!--[-->");
			Card($$renderer, {
				icon: sel?.icon || "mdi:fan",
				title: sel?.name || "Lüftung",
				subtitle: subtitle(),
				color: sel?.color || "rgb(94, 200, 216)",
				muted: stale() || !duration(),
				preview,
				children: ($$renderer) => {
					$$renderer.push(`<svg viewBox="0 0 400 334" role="img"${attr("aria-label", `Lüftung, ${subtitle()}`)} class="svelte-xzrs1c"><!--[-->`);
					const each_array = ensure_array_like(arrows);
					for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
						let arrow = each_array[$$index];
						$$renderer.push(`<path${attr_class("air svelte-xzrs1c", void 0, { "warm": arrow.warm })}${attr("d", arrow.d)} marker-end="none"></path>`);
					}
					$$renderer.push(`<!--]--><path class="head svelte-xzrs1c" d="M 90 131 L 99 138 L 89 143"></path><path class="head svelte-xzrs1c" d="M 339 93 L 344 83 L 350 92"></path><path class="head warm svelte-xzrs1c" d="M 310 191 L 301 196 L 311 203"></path><path class="head warm svelte-xzrs1c" d="M 61 241 L 56 251 L 50 242"></path><circle class="housing svelte-xzrs1c" cx="200" cy="167" r="94"></circle><g${attr_class("wheel svelte-xzrs1c", void 0, { "idle": !duration() })}${attr_style("", {
						"animation-duration": `${stringify(duration() || 1)}s`,
						"animation-play-state": duration() ? "running" : "paused"
					})}><!--[-->`);
					const each_array_1 = ensure_array_like([
						0,
						1,
						2,
						3,
						4,
						5,
						6
					]);
					for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
						let blade = each_array_1[$$index_1];
						$$renderer.push(`<path class="blade svelte-xzrs1c"${attr("transform", `rotate(${stringify(blade * 360 / 7)} 200 167)`)} d="M 204 149 C 196 118 208 88 236 85 C 252 92 260 104 263 116 C 236 118 216 132 214 156 Z"></path>`);
					}
					$$renderer.push(`<!--]--><circle class="hub svelte-xzrs1c" cx="200" cy="167" r="22"></circle><circle class="pin svelte-xzrs1c" cx="200" cy="167" r="6"></circle></g><!--[-->`);
					const each_array_2 = ensure_array_like(corners);
					for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
						let c = each_array_2[$$index_2];
						$$renderer.push(`<g${attr("text-anchor", c.anchor)}><text class="label svelte-xzrs1c"${attr("x", c.x)}${attr("y", c.y + 14)}>${escape_html(c.label)}</text><text class="temp svelte-xzrs1c"${attr("x", c.x)}${attr("y", c.y + 44)}>${escape_html(formatNumber(read(`${c.key}_temp`), "°"))}</text>`);
						if (sel?.entities?.[`${c.key}_humidity`]) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<text class="label svelte-xzrs1c"${attr("x", c.x)}${attr("y", c.y + 65)}>${escape_html(formatNumber(read(`${c.key}_humidity`), "%", 0))}</text>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--></g>`);
					}
					$$renderer.push(`<!--]--></svg> `);
					if (sel?.entities?.filter_days && !preview) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<div${attr_class("filter svelte-xzrs1c", void 0, { "low": days() !== void 0 && days() <= 14 })}><span>Filter</span> <span class="bar svelte-xzrs1c"><span class="svelte-xzrs1c"${attr_style("", { width: `${stringify(Math.max(0, Math.min(100, (days() ?? 0) / 180 * 100)))}%` })}></span></span> <span>${escape_html(days() === void 0 ? "–" : `${Math.round(days())} Tage`)}</span></div>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				},
				$$slots: { default: true }
			});
			$$renderer.push("<!--]-->");
		} else {
			$$renderer.push("<!--[!-->");
			$$renderer.push("<!--]-->");
		}
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Tiles/EnergyFlow.svelte
function EnergyFlow($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { sel, preview = false, card: Card } = $$props;
		let entity = derived(() => (key) => store_get($$store_subs ??= {}, "$states", states)?.[sel?.entities?.[key]]);
		let stale = derived(() => isStale(TILES.energy_flow.fields.map((f) => entity()(f.key)), store_get($$store_subs ??= {}, "$timer", timer).getTime()));
		let read = derived(() => (key) => stale() ? void 0 : num(entity()(key)));
		let hasBattery = derived(() => !!sel?.entities?.battery_power);
		let energy = derived(() => energyFlows({
			ac: read()("ac_power"),
			dc: read()("dc_power"),
			meter: read()("grid_power"),
			battery: read()("battery_power"),
			hasBattery: hasBattery()
		}));
		let level = derived(() => read()("battery_level"));
		const PATHS = {
			pvHouse: {
				d: "M 222 100 C 222 160 260 176 316 176",
				from: "pv",
				x: 262,
				y: 140
			},
			pvGrid: {
				d: "M 178 100 C 178 160 140 176 84 176",
				from: "pv",
				x: 138,
				y: 140
			},
			pvBattery: {
				d: "M 200 104 L 200 266",
				from: "pv",
				x: 200,
				y: 160
			},
			gridHouse: {
				d: "M 84 188 L 316 188",
				from: "grid",
				x: 136,
				y: 188
			},
			batteryHouse: {
				d: "M 222 270 C 222 216 260 200 316 200",
				from: "battery",
				x: 262,
				y: 240
			},
			gridBattery: {
				d: "M 84 200 C 140 200 178 216 178 270",
				from: "grid",
				x: 138,
				y: 240
			}
		};
		const keys = Object.keys(PATHS);
		let active = derived(() => keys.filter((key) => (energy().flows[key] ?? 0) >= 10));
		let nodes = derived(() => [
			{
				id: "pv",
				label: "Solar",
				icon: "mdi:solar-power",
				x: 200,
				y: 68,
				value: formatPower(energy().pv),
				on: (energy().pv ?? 0) >= 10
			},
			{
				id: "grid",
				label: energy().grid === void 0 || Math.abs(energy().grid) < 10 ? "Netz" : energy().grid > 0 ? "Netzbezug" : "Einspeisung",
				icon: "mdi:transmission-tower",
				x: 48,
				y: 188,
				value: formatPower(energy().grid),
				on: Math.abs(energy().grid ?? 0) >= 10
			},
			{
				id: "house",
				label: "Haus",
				icon: "mdi:home",
				x: 352,
				y: 188,
				value: formatPower(energy().house),
				on: (energy().house ?? 0) >= 10
			},
			{
				id: "battery",
				label: level() === void 0 ? "Batterie" : `Batterie ${Math.round(level())} %`,
				icon: level() === void 0 ? "mdi:battery-unknown" : level() < 10 ? "mdi:battery-outline" : level() >= 95 ? "mdi:battery" : `mdi:battery-${Math.round(level() / 10) * 10}`,
				x: 200,
				y: 302,
				value: formatPower(energy().battery),
				on: Math.abs(energy().battery ?? 0) >= 10
			}
		].filter((node) => node.id !== "battery" || hasBattery() || sel?.entities?.battery_level));
		let subtitle = derived(() => stale() ? "keine Daten" : `Haus ${formatPower(energy().house)} · Solar ${formatPower(energy().pv)}`);
		if (Card) {
			$$renderer.push("<!--[-->");
			Card($$renderer, {
				icon: sel?.icon || "mdi:solar-power",
				title: sel?.name || "Energiefluss",
				subtitle: subtitle(),
				color: sel?.color || "rgb(245, 190, 80)",
				muted: stale(),
				preview,
				children: ($$renderer) => {
					$$renderer.push(`<svg viewBox="0 0 400 372" role="img"${attr("aria-label", `Energiefluss, ${subtitle()}`)} class="svelte-1bazqzd"><!--[-->`);
					const each_array = ensure_array_like(keys);
					for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
						let key = each_array[$$index];
						if (hasBattery() || !/attery/.test(key)) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<path class="line svelte-1bazqzd"${attr("d", PATHS[key].d)}></path>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]-->`);
					}
					$$renderer.push(`<!--]--><!--[-->`);
					const each_array_1 = ensure_array_like(active());
					for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
						let key = each_array_1[$$index_1];
						$$renderer.push(`<path${attr_class(`line on ${stringify(PATHS[key].from)}`, "svelte-1bazqzd")}${attr("d", PATHS[key].d)}></path><path${attr_class(`dots ${stringify(PATHS[key].from)}`, "svelte-1bazqzd")}${attr("d", PATHS[key].d)}${attr_style("", { "animation-duration": `${stringify(flowDuration(energy().flows[key]))}s` })}><title>${escape_html(formatPower(energy().flows[key]))}</title></path>`);
					}
					$$renderer.push(`<!--]--><!--[-->`);
					const each_array_2 = ensure_array_like(nodes());
					for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
						let node = each_array_2[$$index_2];
						$$renderer.push(`<g${attr_class(`node ${stringify(node.id)}`, "svelte-1bazqzd", { "on": node.on })}><circle class="back svelte-1bazqzd"${attr("cx", node.x)}${attr("cy", node.y)} r="36"></circle><circle class="ring svelte-1bazqzd"${attr("cx", node.x)}${attr("cy", node.y)} r="36"></circle>`);
						if (node.id === "battery" && level() !== void 0) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<circle class="soc svelte-1bazqzd"${attr("cx", node.x)}${attr("cy", node.y)} r="36" pathLength="100"${attr("stroke-dasharray", `${stringify(Math.max(0, Math.min(100, level())))} 100`)}${attr("transform", `rotate(-90 ${stringify(node.x)} ${stringify(node.y)})`)}></circle>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--><svg${attr("x", node.x - 13)}${attr("y", node.y - 27)} width="26" height="26" class="svelte-1bazqzd">`);
						Icon($$renderer, {
							icon: node.icon,
							width: "26",
							height: "26"
						});
						$$renderer.push(`<!----></svg><text class="value svelte-1bazqzd"${attr("x", node.x)}${attr("y", node.y + 17)}>${escape_html(node.value)}</text><text class="label svelte-1bazqzd"${attr("x", node.id === "battery" ? node.x : node.x)}${attr("y", node.id === "pv" ? node.y - 46 : node.y + 57)}>${escape_html(node.label)}</text></g>`);
					}
					$$renderer.push(`<!--]--></svg>`);
				},
				$$slots: { default: true }
			});
			$$renderer.push("<!--]-->");
		} else {
			$$renderer.push("<!--[!-->");
			$$renderer.push("<!--]-->");
		}
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Tiles/HeatPump.svelte
function HeatPump($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { sel, preview = false, card: Card } = $$props;
		let entity = derived(() => (key) => store_get($$store_subs ??= {}, "$states", states)?.[sel?.entities?.[key]]);
		let stale = derived(() => isStale(TILES.heat_pump.fields.map((f) => entity()(f.key)), store_get($$store_subs ??= {}, "$timer", timer).getTime()));
		let read = derived(() => (key) => stale() ? void 0 : num(entity()(key)));
		let water = derived(() => read()("water_temp"));
		let target = derived(() => read()("water_target"));
		let status = derived(() => heatPumpStatus(read()("status")));
		let running = derived(() => !!status()?.length);
		const position = (t) => Math.max(0, Math.min(1, (t - 20) / 40)) * 75;
		let values = derived(() => [
			["outdoor_temp", "Außen"],
			["flow_temp", "Vorlauf"],
			["return_temp", "Rücklauf"],
			["buffer_temp", "Puffer"]
		].filter(([key]) => read()(key) !== void 0).map(([key, label]) => ({
			label,
			text: formatNumber(read()(key), "°")
		})));
		let power = derived(() => read()("power"));
		let subtitle = derived(() => stale() ? "keine Daten" : !status() ? "Status unbekannt" : status().join(" · ") || "Bereit");
		if (Card) {
			$$renderer.push("<!--[-->");
			Card($$renderer, {
				icon: sel?.icon || "mdi:heat-pump-outline",
				title: sel?.name || "Wärmepumpe",
				subtitle: subtitle(),
				color: sel?.color || "rgb(236, 130, 100)",
				muted: stale() || !running(),
				preview,
				children: ($$renderer) => {
					$$renderer.push(`<svg viewBox="0 0 400 214" role="img"${attr("aria-label", `Warmwasser ${stringify(formatNumber(water(), "°"))}`)} class="svelte-1fnr9q9"><g transform="rotate(135 200 112)"><circle class="track svelte-1fnr9q9" cx="200" cy="112" r="96" pathLength="100"></circle>`);
					if (water() !== void 0) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<circle class="fill svelte-1fnr9q9" cx="200" cy="112" r="96" pathLength="100"${attr("stroke-dasharray", `${stringify(position(water()))} 100`)}></circle>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></g>`);
					if (target() !== void 0) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<line class="mark svelte-1fnr9q9" x1="200" y1="6" x2="200" y2="26"${attr("transform", `rotate(${stringify(position(target()) * 3.6 - 135)} 200 112)`)}></line>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--><text class="label svelte-1fnr9q9" x="200" y="78">Warmwasser</text><text class="big svelte-1fnr9q9" x="200" y="128">${escape_html(formatNumber(water(), "°"))}</text><text class="label svelte-1fnr9q9" x="200" y="156">Soll ${escape_html(formatNumber(target(), "°", 0))}</text></svg> `);
					if (!preview && (values().length || power() !== void 0)) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<dl class="svelte-1fnr9q9"><!--[-->`);
						const each_array = ensure_array_like(values());
						for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
							let item = each_array[$$index];
							$$renderer.push(`<div><dt class="svelte-1fnr9q9">${escape_html(item.label)}</dt> <dd class="svelte-1fnr9q9">${escape_html(item.text)}</dd></div>`);
						}
						$$renderer.push(`<!--]--> `);
						if (power() !== void 0) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<div><dt class="svelte-1fnr9q9">Leistung</dt> <dd class="svelte-1fnr9q9">${escape_html(formatNumber(power(), entity()("power")?.attributes?.unit_of_measurement ?? "kW"))}</dd></div>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--></dl>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				},
				$$slots: { default: true }
			});
			$$renderer.push("<!--]-->");
		} else {
			$$renderer.push("<!--[!-->");
			$$renderer.push("<!--]-->");
		}
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Tiles/Schedule.svelte
function Schedule($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { sel, preview = false, card: Card } = $$props;
		let days = derived(() => TILES.schedule.fields.map((field) => {
			const entity_id = sel?.entities?.[field.key];
			const value = entity_id ? store_get($$store_subs ??= {}, "$states", states)?.[entity_id]?.state : void 0;
			return {
				...field,
				entity_id,
				value: value ? validTime(value, "00:00", "23:59") ?? "" : ""
			};
		}));
		let shown = derived(() => preview ? days().slice(0, 3) : days());
		let min = derived(() => sel?.min ?? "03:00");
		let max = derived(() => sel?.max ?? "15:00");
		if (Card) {
			$$renderer.push("<!--[-->");
			Card($$renderer, {
				icon: sel?.icon || "mdi:calendar-clock",
				title: sel?.name || "Warmwasser-Zeitplan",
				subtitle: "Warm bis spätestens",
				color: sel?.color || "rgb(110, 160, 240)",
				preview,
				children: ($$renderer) => {
					$$renderer.push(`<div class="days svelte-163icgs"><!--[-->`);
					const each_array = ensure_array_like(shown());
					for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
						let day = each_array[$$index];
						$$renderer.push(`<label class="svelte-163icgs"><span>${escape_html(day.label)}</span> <input type="time"${attr("value", day.value)}${attr("min", min())}${attr("max", max())}${attr("disabled", !day.entity_id || preview, true)} class="svelte-163icgs"/></label>`);
					}
					$$renderer.push(`<!--]--></div>`);
				},
				$$slots: { default: true }
			});
			$$renderer.push("<!--]-->");
		} else {
			$$renderer.push("<!--[!-->");
			$$renderer.push("<!--]-->");
		}
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Tiles/Values.svelte
function Values($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { sel, preview = false, card: Card } = $$props;
		const DEFAULT_LABELS = {
			v1: "Ist",
			v2: "Ziel",
			v3: "Wert 3"
		};
		let values = derived(() => [
			"v1",
			"v2",
			"v3"
		].filter((key) => sel?.entities?.[key]).map((key) => {
			const entity = store_get($$store_subs ??= {}, "$states", states)?.[sel.entities[key]];
			const unit = entity?.attributes?.unit_of_measurement ?? "";
			const value = num(entity);
			const text = value !== void 0 ? formatNumber(value, unit === "°C" ? "°" : unit, Number.isInteger(value) ? 0 : 1) : !entity || [
				"unknown",
				"unavailable",
				""
			].includes(entity.state) ? "–" : entity.state;
			return {
				key,
				label: sel?.labels?.[key] || DEFAULT_LABELS[key],
				text: text.trim()
			};
		}));
		if (Card) {
			$$renderer.push("<!--[-->");
			Card($$renderer, {
				icon: sel?.icon || "mdi:water-thermometer",
				title: sel?.name || "Warmwasser",
				subtitle: values().length ? "" : "Keine Werte gewählt",
				color: sel?.color || "rgb(236, 130, 100)",
				preview,
				children: ($$renderer) => {
					$$renderer.push(`<dl class="svelte-1l51bn7"><!--[-->`);
					const each_array = ensure_array_like(values());
					for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
						let value = each_array[$$index];
						$$renderer.push(`<div class="svelte-1l51bn7"><dt class="svelte-1l51bn7">${escape_html(value.label)}</dt> <dd class="svelte-1l51bn7">${escape_html(value.text)}</dd></div>`);
					}
					$$renderer.push(`<!--]--></dl>`);
				},
				$$slots: { default: true }
			});
			$$renderer.push("<!--]-->");
		} else {
			$$renderer.push("<!--[!-->");
			$$renderer.push("<!--]-->");
		}
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Tiles/Chips.svelte
function Chips($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		/** Mushroom chips: one quiet line of information, unknown values are left out */
		let { sel } = $$props;
		let entity = derived(() => (key) => store_get($$store_subs ??= {}, "$states", states)?.[sel?.entities?.[key]]);
		let usable = (state) => state !== void 0 && ![
			"unknown",
			"unavailable",
			""
		].includes(state);
		let chips = derived(() => {
			const list = [];
			const presence = presenceText(entity()("presence")?.state);
			if (presence) list.push({
				key: "presence",
				icon: "mdi:home-account",
				text: presence
			});
			const outdoor = num(entity()("outdoor"));
			if (outdoor !== void 0) list.push({
				key: "outdoor",
				icon: "mdi:thermometer",
				text: formatNumber(outdoor, "°")
			});
			const trash = entity()("trash")?.state;
			if (usable(trash)) {
				const when = pickupText(num(entity()("trash_days")));
				list.push({
					key: "trash",
					icon: "mdi:trash-can-outline",
					text: `${trash} ${when}`.trim()
				});
			}
			const extra = entity()("extra");
			if (extra && usable(extra.state)) {
				const unit = extra.attributes?.unit_of_measurement ?? "";
				list.push({
					key: "extra",
					icon: sel?.icon || "mdi:information-outline",
					text: `${extra.state} ${unit}`.trim()
				});
			}
			return list;
		});
		$$renderer.push(`<div class="chips svelte-9bfwoc"${attr_style("", { "--accent": sel?.color || "rgb(148, 163, 184)" })}><!--[-->`);
		const each_array = ensure_array_like(chips());
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let chip = each_array[$$index];
			$$renderer.push(`<span class="chip svelte-9bfwoc">`);
			Icon($$renderer, {
				icon: chip.icon,
				width: "1.1rem",
				height: "1.1rem"
			});
			$$renderer.push(`<!---->${escape_html(chip.text)}</span>`);
		}
		$$renderer.push(`<!--]--> `);
		if (!chips().length && store_get($$store_subs ??= {}, "$editMode", editMode)) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<span class="chip svelte-9bfwoc">Info-Zeile: keine Werte</span>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Tiles/Tile.svelte
function Tile($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { sel, preview = false } = $$props;
		const bodies = {
			ventilation: Ventilation,
			energy_flow: EnergyFlow,
			heat_pump: HeatPump,
			schedule: Schedule,
			values: Values,
			chips: Chips
		};
		let Body = derived(() => bodies[sel?.type]);
		if (Body()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div${attr_class("tile svelte-ue2l9t", void 0, { "edit": store_get($$store_subs ??= {}, "$editMode", editMode) && !preview })}>`);
			if (Body()) {
				$$renderer.push("<!--[-->");
				Body()($$renderer, {
					sel,
					preview,
					card: TileCard
				});
				$$renderer.push("<!--]-->");
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push("<!--]-->");
			}
			$$renderer.push(`</div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Main/Content.svelte
function Content($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { item, sectionName = void 0 } = $$props;
		function content($$renderer) {
			if (item?.type === "configure") {
				$$renderer.push("<!--[0-->");
				Configure($$renderer, { sel: item });
			} else if (item?.type === "button") {
				$$renderer.push("<!--[1-->");
				Button($$renderer, {
					sel: item,
					sectionName
				});
			} else if (item?.type === "days_since") {
				$$renderer.push("<!--[2-->");
				DaysSince($$renderer, {
					sel: item});
			} else if (item?.type === "entities") {
				$$renderer.push("<!--[3-->");
				Entities($$renderer, {
					sel: item});
			} else if (item?.type === "temperatures") {
				$$renderer.push("<!--[4-->");
				Temperatures($$renderer, {
					sel: item});
			} else if (item?.type === "spotify_player") {
				$$renderer.push("<!--[5-->");
				SpotifyPlayer($$renderer, {
					sel: item,
					sectionName
				});
			} else if (item?.type === "spotify_player_large") {
				$$renderer.push("<!--[6-->");
				SpotifyPlayer($$renderer, {
					sel: item,
					sectionName,
					large: true
				});
			} else if (item?.type === "conditional_media") {
				$$renderer.push("<!--[7-->");
				ConditionalMedia($$renderer, { sel: item });
			} else if (item?.type === "picture_elements") {
				$$renderer.push("<!--[8-->");
				PictureElements($$renderer, { sel: item });
			} else if (item?.type === "camera") {
				$$renderer.push("<!--[9-->");
				Camera($$renderer, {
					sel: item,
					responsive: false,
					muted: true,
					controls: false
				});
			} else if (isTile(item?.type)) {
				$$renderer.push("<!--[10-->");
				Tile($$renderer, { sel: item });
			} else if (item?.type === "empty") {
				$$renderer.push("<!--[11-->");
				Empty($$renderer);
			} else {
				$$renderer.push("<!--[-1-->");
				Configure($$renderer, { sel: { id: item?.id } });
			}
			$$renderer.push(`<!--]-->`);
		}
		if (item?.alert) {
			$$renderer.push("<!--[0-->");
			AlertFrame($$renderer, {
				rule: item.alert,
				children: ($$renderer) => {
					content($$renderer);
				}});
		} else {
			$$renderer.push("<!--[-1-->");
			content($$renderer);
		}
		$$renderer.push(`<!--]-->`);
	});
}
// src/lib/Main/DragIndicator.svelte
function DragIndicator($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		$$renderer.push(`<div class="drag-handle svelte-4zcatm"${attr("title", store_get($$store_subs ??= {}, "$lang", lang)("drag_and_drop"))}><div class="icon svelte-4zcatm">`);
		Icon($$renderer, {
			icon: "mdi:drag",
			height: "none"
		});
		$$renderer.push(`<!----></div></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Main/DeleteButton.svelte
function DeleteButton($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { view, section } = $$props;
		$$renderer.push(`<button${attr("title", store_get($$store_subs ??= {}, "$lang", lang)("remove"))} class="svelte-1qaaxgw"><div class="icon svelte-1qaaxgw">`);
		Icon($$renderer, {
			icon: "ic:round-delete",
			height: "none"
		});
		$$renderer.push(`<!----></div> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></button>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Conditional.ts
/**
* Checks every section in a view
* Runs whenever paramerers changes
*/
function handleVisibility($editMode, sections, states) {
	const viewSections = [];
	sections.forEach((section) => {
		if (handleAllConditions($editMode, states, section)) {
			if ((section.type === "horizontal-stack" || section.type === "vertical-stack") && section.sections) {
				const stack = section.sections.filter((nested) => handleAllConditions($editMode, states, nested)).map((nested) => {
					if (nested.type === "vertical-stack" && nested.sections) {
						const nestedStack = nested.sections.filter((deepNested) => handleAllConditions($editMode, states, deepNested));
						if (nestedStack.length > 0) return {
							...nested,
							sections: nestedStack
						};
						return null;
					}
					return nested;
				}).filter((nested) => nested !== null);
				if (stack.length > 0) {
					section = {
						...section,
						sections: stack
					};
					viewSections.push(section);
				}
			} else viewSections.push(section);
		}
	});
	return viewSections;
}
/**
* Handles every section in handleVisibility
*/
function handleAllConditions($editMode, $states, section) {
	if (!$states || !section?.visibility) return true;
	return section.visibility.every((condition) => validateCondition($editMode, $states, section, condition));
}
/**
* Validates every condition in handleAllConditions
*/
function validateCondition($editMode, $states, section, condition) {
	switch (condition?.condition) {
		case "and": return handleAnd($editMode, $states, section, condition);
		case "or": return handleOr($editMode, $states, section, condition);
		case "state": return handleState($states, condition);
		case "numeric_state": return handleNumericState($states, condition);
		case "screen": return handleScreen($editMode, section, condition);
		default: return false;
	}
}
/**
* State
*/
function handleState($states, conditions) {
	if (!conditions?.entity || !$states?.[conditions?.entity]) return false;
	const entityState = $states?.[conditions?.entity]?.state;
	if (typeof conditions?.state !== "undefined" && conditions?.state !== "") return entityState === conditions?.state;
	else if (typeof conditions?.state_not !== "undefined" && conditions?.state_not !== "") return entityState !== conditions?.state_not;
	else return false;
}
/**
* Numeric
*/
function handleNumericState($states, conditions) {
	if (!conditions?.entity || !$states?.[conditions?.entity]) return false;
	const entityState = parseFloat($states?.[conditions?.entity]?.state);
	if (isNaN(entityState)) return false;
	else if (typeof conditions?.above === "number" && typeof conditions?.below === "number") return entityState > conditions?.above && entityState < conditions?.below;
	else if (typeof conditions?.above === "number") return entityState > conditions?.above;
	else if (typeof conditions?.below === "number") return entityState < conditions?.below;
	else return false;
}
/**
* And
*/
function handleAnd($editMode, $states, section, condition) {
	if (!condition.conditions?.length) return false;
	return condition.conditions?.every((subCondition) => validateCondition($editMode, $states, section, subCondition)) ?? false;
}
/**
* Or
*/
function handleOr($editMode, $states, section, condition) {
	if (!condition.conditions?.length) return false;
	return condition.conditions?.some((subCondition) => validateCondition($editMode, $states, section, subCondition)) ?? false;
}
var mediaQueries = writable({});
function handleScreen($editMode, section, conditions) {
	const id = section?.id;
	if (!id || !conditions?.media_query) return false;
	if ($editMode) return window?.matchMedia(conditions?.media_query)?.matches;
	const prev = get(mediaQueries)?.[id];
	if (prev?.mql && prev?.listener) {
		prev?.mql?.removeEventListener("change", prev?.listener);
		delete prev?.listener;
	}
	const mql = window?.matchMedia(conditions?.media_query);
	const listener = () => {
		mediaQueries?.update((mqs) => ({
			...mqs,
			[id]: {
				...mqs?.[id],
				matches: mql?.matches
			}
		}));
	};
	mql?.addEventListener("change", listener);
	mediaQueries?.update((mqs) => {
		return {
			...mqs,
			[id]: {
				mql,
				listener,
				matches: mql?.matches
			}
		};
	});
	return mql?.matches;
}
// src/lib/Main/VisibilitySectionButton.svelte
function VisibilitySectionButton($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { section } = $$props;
		/**
		* Checks if `visibility` exists on current section
		*/
		let conditions = derived(() => section?.visibility && section?.visibility?.length > 0);
		/**
		* Evaluates all conditions in section `visibility`
		*/
		let visible = derived(() => handleAllConditions(store_get($$store_subs ??= {}, "$editMode", editMode), store_get($$store_subs ??= {}, "$states", states), section));
		$$renderer.push(`<button${attr("title", !conditions() ? store_get($$store_subs ??= {}, "$lang", lang)("visibility") : store_get($$store_subs ??= {}, "$lang", lang)(visible() ? "visible" : "hidden"))} class="svelte-z90q16"${attr_style("", {
			color: conditions() ? "#3b0f0f" : "inherit",
			"background-color": conditions() ? "#ffc008" : "var(--theme-button-background-color-off)",
			transition: `background-color ${stringify(store_get($$store_subs ??= {}, "$motion", motion))}ms ease`
		})}><div class="icon svelte-z90q16">`);
		Icon($$renderer, {
			icon: visible() ? "lucide:eye" : "lucide:eye-off",
			height: "none"
		});
		$$renderer.push(`<!----></div></button>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Main/AlignButtons.svelte
function AlignButtons($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { section } = $$props;
		const options = [
			[
				"start",
				"mdi:format-align-left",
				"Links"
			],
			[
				"center",
				"mdi:format-align-center",
				"Mitte"
			],
			[
				"end",
				"mdi:format-align-right",
				"Rechts"
			],
			[
				"between",
				"mdi:format-align-justify",
				"Verteilt"
			]
		];
		let open = false;
		let current = derived(() => section?.align ?? "start");
		let currentIcon = derived(() => options.find((o) => o[0] === current())?.[1] ?? options[0][1]);
		$$renderer.push(`<div class="align svelte-1qqcq3n"><button type="button" class="trigger svelte-1qqcq3n" title="Anordnung der Kacheln" aria-label="Anordnung der Kacheln" aria-haspopup="true"${attr("aria-expanded", open)}>`);
		Icon($$renderer, {
			icon: currentIcon(),
			height: "1.2rem",
			width: "1.2rem"
		});
		$$renderer.push(`<!----></button> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
	});
}
// src/lib/Main/SectionTitle.svelte
function SectionTitle($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { value: initialValue} = $$props;
		let value = derived(() => initialValue);
		$$renderer.push(`<div class="hidden svelte-y295wg">`);
		if (value() === "") {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`${escape_html(store_get($$store_subs ??= {}, "$lang", lang)("section"))}`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`${html(value().replaceAll(" ", "&nbsp;"))}`);
		}
		$$renderer.push(`<!--]--></div> <form><input class="input svelte-y295wg"${attr("name", value())}${attr("value", value())} autocomplete="off" spellcheck="false"${attr("placeholder", store_get($$store_subs ??= {}, "$lang", lang)("section"))}${attr_style("", { width: `${stringify(NaN)}px` })}/></form>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Main/SectionHeader.svelte
function SectionHeader($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { view, section } = $$props;
		if (section?.name !== "" || store_get($$store_subs ??= {}, "$editMode", editMode)) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<header class="svelte-1m3cf33"><h1 class="svelte-1m3cf33"${attr_style("", { cursor: store_get($$store_subs ??= {}, "$editMode", editMode) ? "text" : "initial" })}>`);
			if (store_get($$store_subs ??= {}, "$editMode", editMode)) {
				$$renderer.push("<!--[0-->");
				SectionTitle($$renderer, {
					value: section.name});
			} else if (section?.name === "") {
				$$renderer.push("<!--[1-->");
				$$renderer.push(`${html("&nbsp;")}`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`${escape_html(section?.name)}`);
			}
			$$renderer.push(`<!--]--></h1> `);
			if (store_get($$store_subs ??= {}, "$editMode", editMode)) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="right svelte-1m3cf33">`);
				AlignButtons($$renderer, { section });
				$$renderer.push(`<!----> `);
				DragIndicator($$renderer);
				$$renderer.push(`<!----> `);
				VisibilitySectionButton($$renderer, { section });
				$$renderer.push(`<!----> `);
				DeleteButton($$renderer, {
					view,
					section
				});
				$$renderer.push(`<!----></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></header>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Main/HorizontalStackHeader.svelte
function HorizontalStackHeader($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { view, section } = $$props;
		if (store_get($$store_subs ??= {}, "$editMode", editMode)) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<header class="svelte-2xnw6k"><span class="title svelte-2xnw6k">${escape_html(store_get($$store_subs ??= {}, "$lang", lang)("horizontal_stack"))}</span> <span class="right svelte-2xnw6k">`);
			DragIndicator($$renderer);
			$$renderer.push(`<!----> `);
			VisibilitySectionButton($$renderer, { section });
			$$renderer.push(`<!----> `);
			DeleteButton($$renderer, {
				view,
				section
			});
			$$renderer.push(`<!----></span></header>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Main/VerticalStackHeader.svelte
function VerticalStackHeader($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { view, section } = $$props;
		if (store_get($$store_subs ??= {}, "$editMode", editMode)) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<header class="svelte-vhhpq"><span class="title svelte-vhhpq">${escape_html(store_get($$store_subs ??= {}, "$lang", lang)("vertical_stack"))}</span> <span class="right svelte-vhhpq">`);
			DragIndicator($$renderer);
			$$renderer.push(`<!----> `);
			VisibilitySectionButton($$renderer, { section });
			$$renderer.push(`<!----> `);
			DeleteButton($$renderer, {
				view,
				section
			});
			$$renderer.push(`<!----></span></header>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Main/Scenes.svelte
function Scenes($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { sel } = $$props;
		let active = false;
		let timeout;
		const iconSize = "2rem";
		let icon = derived(() => sel?.icon);
		onDestroy(() => clearTimeout(timeout));
		if (sel?.type === "configure") {
			$$renderer.push("<!--[0-->");
			Configure($$renderer, { sel });
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<div${attr_class("btn svelte-xubjii", void 0, { "active": active })}${attr_style("", {
				transition: `background-color ${stringify(store_get($$store_subs ??= {}, "$motion", motion))}ms ease`,
				cursor: store_get($$store_subs ??= {}, "$editMode", editMode) ? "unset" : "pointer"
			})}><div class="icon svelte-xubjii">`);
			if (icon()) {
				$$renderer.push("<!--[0-->");
				await_block($$renderer, loadIcon(icon()), () => {
					Icon($$renderer, {
						icon: "ph:dot",
						style: "font-size: 2rem"
					});
				}, (resolvedIcon) => {
					Icon($$renderer, {
						icon: resolvedIcon,
						style: "font-size: 2rem"
					});
				});
				$$renderer.push(`<!--]-->`);
			} else if (sel?.entity_id) {
				$$renderer.push("<!--[1-->");
				ComputeIcon($$renderer, {
					entity_id: sel?.entity_id,
					skipEntityPicture: true,
					size: iconSize
				});
			} else {
				$$renderer.push("<!--[-1-->");
				Icon($$renderer, {
					icon: "ooui:help-ltr",
					style: "font-size: 2rem"
				});
			}
			$$renderer.push(`<!--]--></div> <div class="name svelte-xubjii">${escape_html(getName(sel, store_get($$store_subs ??= {}, "$states", states)?.[sel?.entity_id]))}</div></div>`);
		}
		$$renderer.push(`<!--]-->`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
// src/lib/Main/Index.svelte
function Index($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { view, altKeyPressed } = $$props;
		const stackHeight = store_get($$store_subs ??= {}, "$itemHeight", itemHeight) * 1.65;
		function sectionStyles(sectionType, editMode, motion, empty, align) {
			return `
			justify-content: ${ALIGN_CSS[align ?? ""] ?? "start"};
			min-height: ${sectionType === "scenes" ? "4.8rem" : `${store_get($$store_subs ??= {}, "$itemHeight", itemHeight)}px`};
			background-color: ${empty ? "rgba(255, 190, 10, 0.25)" : sectionType === "scenes" ? "rgba(0, 0, 0, 0.125)" : "transparent"};
			outline: ${empty ? "2px dashed #ffc107" : "none"};
			transition: ${editMode ? `background-color ${motion / 2}ms ease, min-height ${motion}ms ease` : "none"};
    `;
		}
		function itemStyles(type, size, mobileOrder, cols, rows) {
			const span = { ...[
				"conditional_media",
				"picture_elements",
				"camera",
				"spotify_player_large",
				"entities",
				"temperatures"
			].includes(type) ? {
				column: 2,
				row: 4
			} : gridSpan(type, size) };
			if (type !== "chips" && Number(cols) >= 1) span.column = Math.min(12, Math.round(Number(cols)));
			if (Number(rows) >= 1) span.row = Math.min(12, Math.round(Number(rows)));
			const minHeight = Number(rows) >= 1 ? `min-height: ${rowsToRem(span.row)};` : "";
			return `
			grid-column: ${type === "chips" ? "1 / -1" : `span ${span.column}`};
			grid-row: span ${span.row};
			${minHeight}
			display: ${type ? "" : "none"};
			--mobile-order: ${mobileOrder || 500};
    `;
		}
		let viewSections = derived(() => store_get($$store_subs ??= {}, "$editMode", editMode) ? view?.sections : typeof store_get($$store_subs ??= {}, "$mediaQueries", mediaQueries) === "object" && handleVisibility(store_get($$store_subs ??= {}, "$editMode", editMode), view?.sections, store_get($$store_subs ??= {}, "$states", states)));
		$$renderer.push(`<main class="svelte-z5t3v5"${attr_style("", {
			transition: `opacity ${stringify(store_get($$store_subs ??= {}, "$motion", motion))}ms ease, outline-color ${stringify(store_get($$store_subs ??= {}, "$motion", motion))}ms ease`,
			opacity: store_get($$store_subs ??= {}, "$editMode", editMode) && view?.sections.length === 0 ? "0" : "1"
		})}><!--[-->`);
		const each_array = ensure_array_like(viewSections());
		for (let $$index_8 = 0, $$length = each_array.length; $$index_8 < $$length; $$index_8++) {
			let section = each_array[$$index_8];
			$$renderer.push(`<section${attr("id", String(section?.id))}${attr("data-id", section?.id)}${attr("data-section-type", section?.type)} class="svelte-z5t3v5">`);
			if (section?.type === "horizontal-stack") {
				$$renderer.push("<!--[0-->");
				HorizontalStackHeader($$renderer, {
					view,
					section
				});
				$$renderer.push(`<!----> <div class="horizontal-stack svelte-z5t3v5"${attr_style("", {
					"min-height": `${stringify(stackHeight)}px`,
					outline: `2px dashed ${store_get($$store_subs ??= {}, "$editMode", editMode) ? "#ffc008" : "transparent"}`,
					transition: `min-height ${stringify(store_get($$store_subs ??= {}, "$motion", motion))}ms ease, outline ${stringify(store_get($$store_subs ??= {}, "$motion", motion) / 2)}ms ease`
				})}><!--[-->`);
				const each_array_1 = ensure_array_like(section?.sections ?? []);
				for (let $$index_3 = 0, $$length = each_array_1.length; $$index_3 < $$length; $$index_3++) {
					let stackSection = each_array_1[$$index_3];
					$$renderer.push(`<section${attr("id", String(stackSection.id))}${attr("data-id", stackSection.id)}${attr("data-section-type", stackSection?.type)} class="svelte-z5t3v5"${attr_style("", { overflow: "hidden" })}>`);
					if (stackSection?.type === "vertical-stack") {
						$$renderer.push("<!--[0-->");
						VerticalStackHeader($$renderer, {
							view,
							section: stackSection
						});
						$$renderer.push(`<!----> <div class="vertical-stack nested svelte-z5t3v5"${attr_style("", {
							"min-height": `${stringify(stackHeight)}px`,
							outline: `2px dashed ${store_get($$store_subs ??= {}, "$editMode", editMode) ? "#08c7ff" : "transparent"}`,
							transition: `min-height ${stringify(store_get($$store_subs ??= {}, "$motion", motion))}ms ease, outline ${stringify(store_get($$store_subs ??= {}, "$motion", motion) / 2)}ms ease`
						})}><!--[-->`);
						const each_array_2 = ensure_array_like(stackSection?.sections ?? []);
						for (let $$index_1 = 0, $$length = each_array_2.length; $$index_1 < $$length; $$index_1++) {
							let nestedSection = each_array_2[$$index_1];
							const empty = store_get($$store_subs ??= {}, "$editMode", editMode) && !nestedSection?.items?.length;
							$$renderer.push(`<section${attr("id", String(nestedSection.id))}${attr("data-id", nestedSection.id)}${attr("data-section-type", nestedSection?.type)} class="svelte-z5t3v5"${attr_style("", { overflow: "hidden" })}>`);
							SectionHeader($$renderer, {
								view,
								section: nestedSection
							});
							$$renderer.push(`<!----> <div class="items svelte-z5t3v5"${attr_style(sectionStyles(stackSection?.type, store_get($$store_subs ??= {}, "$editMode", editMode), store_get($$store_subs ??= {}, "$motion", motion), empty, nestedSection?.align))}><!--[-->`);
							const each_array_3 = ensure_array_like(nestedSection?.items ?? []);
							for (let $$index = 0, $$length = each_array_3.length; $$index < $$length; $$index++) {
								let item = each_array_3[$$index];
								$$renderer.push(`<div${attr("data-id", item?.id)} class="item svelte-z5t3v5" tabindex="-1"${attr_style(itemStyles(item?.type, item?.tile_size, item?.mobile_order, item?.tile_cols, item?.tile_rows))}${attr("data-type", item?.type)}${attr("data-size", item?.tile_size)}>`);
								Content($$renderer, {
									item,
									sectionName: nestedSection?.name
								});
								$$renderer.push(`<!----> `);
								ResizeHandle($$renderer, { item });
								$$renderer.push(`<!----></div>`);
							}
							$$renderer.push(`<!--]--></div></section>`);
						}
						$$renderer.push(`<!--]--></div>`);
					} else {
						$$renderer.push("<!--[-1-->");
						const empty = store_get($$store_subs ??= {}, "$editMode", editMode) && !stackSection?.items?.length;
						SectionHeader($$renderer, {
							view,
							section: stackSection
						});
						$$renderer.push(`<!----> <div class="items svelte-z5t3v5"${attr_style(sectionStyles(section?.type, store_get($$store_subs ??= {}, "$editMode", editMode), store_get($$store_subs ??= {}, "$motion", motion), empty, stackSection?.align))}><!--[-->`);
						const each_array_4 = ensure_array_like(stackSection?.items ?? []);
						for (let $$index_2 = 0, $$length = each_array_4.length; $$index_2 < $$length; $$index_2++) {
							let item = each_array_4[$$index_2];
							$$renderer.push(`<div${attr("data-id", item?.id)} class="item svelte-z5t3v5" tabindex="-1"${attr_style(itemStyles(item?.type, item?.tile_size, item?.mobile_order, item?.tile_cols, item?.tile_rows))}${attr("data-type", item?.type)}${attr("data-size", item?.tile_size)}>`);
							Content($$renderer, {
								item,
								sectionName: stackSection?.name
							});
							$$renderer.push(`<!----> `);
							ResizeHandle($$renderer, { item });
							$$renderer.push(`<!----></div>`);
						}
						$$renderer.push(`<!--]--></div>`);
					}
					$$renderer.push(`<!--]--></section>`);
				}
				$$renderer.push(`<!--]--></div>`);
			} else if (section?.type === "vertical-stack") {
				$$renderer.push("<!--[1-->");
				VerticalStackHeader($$renderer, {
					view,
					section
				});
				$$renderer.push(`<!----> <div class="vertical-stack svelte-z5t3v5"${attr_style("", {
					"min-height": `${stringify(stackHeight)}px`,
					outline: `2px dashed ${store_get($$store_subs ??= {}, "$editMode", editMode) ? "#08c7ff" : "transparent"}`,
					transition: `min-height ${stringify(store_get($$store_subs ??= {}, "$motion", motion))}ms ease, outline ${stringify(store_get($$store_subs ??= {}, "$motion", motion) / 2)}ms ease`
				})}><!--[-->`);
				const each_array_5 = ensure_array_like(section?.sections ?? []);
				for (let $$index_5 = 0, $$length = each_array_5.length; $$index_5 < $$length; $$index_5++) {
					let stackSection = each_array_5[$$index_5];
					const empty = store_get($$store_subs ??= {}, "$editMode", editMode) && !stackSection?.items?.length;
					$$renderer.push(`<section${attr("id", String(stackSection.id))}${attr("data-id", stackSection.id)}${attr("data-section-type", stackSection?.type)} class="svelte-z5t3v5"${attr_style("", { overflow: "hidden" })}>`);
					SectionHeader($$renderer, {
						view,
						section: stackSection
					});
					$$renderer.push(`<!----> <div class="items svelte-z5t3v5"${attr_style(sectionStyles(section?.type, store_get($$store_subs ??= {}, "$editMode", editMode), store_get($$store_subs ??= {}, "$motion", motion), empty, stackSection?.align))}><!--[-->`);
					const each_array_6 = ensure_array_like(stackSection?.items ?? []);
					for (let $$index_4 = 0, $$length = each_array_6.length; $$index_4 < $$length; $$index_4++) {
						let item = each_array_6[$$index_4];
						$$renderer.push(`<div${attr("data-id", item?.id)} class="item svelte-z5t3v5" tabindex="-1"${attr_style(itemStyles(item?.type, item?.tile_size, item?.mobile_order, item?.tile_cols, item?.tile_rows))}${attr("data-type", item?.type)}${attr("data-size", item?.tile_size)}>`);
						Content($$renderer, {
							item,
							sectionName: stackSection?.name
						});
						$$renderer.push(`<!----> `);
						ResizeHandle($$renderer, { item });
						$$renderer.push(`<!----></div>`);
					}
					$$renderer.push(`<!--]--></div></section>`);
				}
				$$renderer.push(`<!--]--></div>`);
			} else if (section?.type === "scenes") {
				$$renderer.push("<!--[2-->");
				const empty = store_get($$store_subs ??= {}, "$editMode", editMode) && !section?.items?.length;
				SectionHeader($$renderer, {
					view,
					section
				});
				$$renderer.push(`<!----> <div class="scenes svelte-z5t3v5"${attr_style(sectionStyles(section?.type, store_get($$store_subs ??= {}, "$editMode", editMode), store_get($$store_subs ??= {}, "$motion", motion), empty, section?.align))}><!--[-->`);
				const each_array_7 = ensure_array_like(section?.items ?? []);
				for (let index = 0, $$length = each_array_7.length; index < $$length; index++) {
					let item = each_array_7[index];
					$$renderer.push(`<div${attr("data-id", item?.id)} tabindex="-1"${attr_class("svelte-z5t3v5", void 0, { "divider": index !== section?.items?.length - 1 })}>`);
					Scenes($$renderer, { sel: item });
					$$renderer.push(`<!----></div>`);
				}
				$$renderer.push(`<!--]--></div>`);
			} else {
				$$renderer.push("<!--[-1-->");
				const empty = store_get($$store_subs ??= {}, "$editMode", editMode) && !section?.items?.length;
				SectionHeader($$renderer, {
					view,
					section
				});
				$$renderer.push(`<!----> <div class="items svelte-z5t3v5"${attr_style(sectionStyles(section?.type, store_get($$store_subs ??= {}, "$editMode", editMode), store_get($$store_subs ??= {}, "$motion", motion), empty, section?.align))}><!--[-->`);
				const each_array_8 = ensure_array_like(section?.items ?? []);
				for (let $$index_7 = 0, $$length = each_array_8.length; $$index_7 < $$length; $$index_7++) {
					let item = each_array_8[$$index_7];
					$$renderer.push(`<div${attr("data-id", item?.id)} class="item svelte-z5t3v5" tabindex="-1"${attr_style(itemStyles(item?.type, item?.tile_size, item?.mobile_order, item?.tile_cols, item?.tile_rows))}${attr("data-type", item?.type)}${attr("data-size", item?.tile_size)}>`);
					Content($$renderer, {
						item,
						sectionName: section?.name
					});
					$$renderer.push(`<!----> `);
					ResizeHandle($$renderer, { item });
					$$renderer.push(`<!----></div>`);
				}
				$$renderer.push(`<!--]--></div>`);
			}
			$$renderer.push(`<!--]--></section>`);
		}
		$$renderer.push(`<!--]--></main>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}

export { Index as default };
//# sourceMappingURL=Index2.js-mU6h2G-a.js.map
