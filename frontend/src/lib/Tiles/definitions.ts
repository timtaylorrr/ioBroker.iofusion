/** The large tile types: name, picture and the data points they read. */

export interface TileField {
	key: string;
	label: string;
	/** known entity of this installation, prefilled if it exists */
	default?: string;
}

export interface TileDefinition {
	label: string;
	description: string;
	icon: string;
	fields: TileField[];
}

const vent = (name: string) => `sensor.0_userdata_0_l_ftung_ist_${name}`;
const solar = (name: string) => `sensor.solaredge_modbus_0_${name}`;
const stiebel = (name: string) => `sensor.stiebel_isg_0_info_anlage_${name}`;
const morning = (day: string) => `input_text.0_userdata_0_w_rmepumpe_warmwasser_morgenzeit_${day}`;

export const TILES: Record<string, TileDefinition> = {
	ventilation: {
		label: 'Lüftung',
		description: 'Lüfterrad mit Stufe, Luftströmen, Leistung und Filter',
		icon: 'mdi:fan',
		fields: [
			{ key: 'stage', label: 'Lüftungsstufe', default: vent('stufe') },
			{ key: 'outdoor_temp', label: 'Außenluft Temperatur', default: vent('aussentemperatur') },
			{ key: 'outdoor_humidity', label: 'Außenluft Feuchte', default: vent('aussenfeuchte') },
			{ key: 'supply_temp', label: 'Zuluft Temperatur', default: vent('zulufttemperatur') },
			{ key: 'extract_temp', label: 'Abluft Temperatur', default: vent('ablufttemperatur') },
			{ key: 'extract_humidity', label: 'Abluft Feuchte', default: vent('abluftfeuchte') },
			{
				key: 'exhaust_temp',
				label: 'Fortluft Temperatur',
				default: 'sensor.mqtt_0_l_ftungsungsanalge_sensor_exhaust_air_temperature'
			},
			{ key: 'power', label: 'Leistungsaufnahme', default: vent('leistung') },
			{ key: 'filter_days', label: 'Filter Resttage', default: vent('filtertage') }
		]
	},
	energy_flow: {
		label: 'Energiefluss',
		description: 'PV, Netz, Haus und Batterie mit Flussrichtung',
		icon: 'mdi:solar-power',
		fields: [
			{ key: 'ac_power', label: 'Wechselrichter Leistung (AC)', default: solar('ac_i_ac_power') },
			{ key: 'dc_power', label: 'Wechselrichter Leistung (DC)', default: solar('dc_i_dc_power') },
			{ key: 'grid_power', label: 'Netzzähler Leistung', default: solar('meter_1_m_ac_power') },
			{
				key: 'battery_power',
				label: 'Batterie Leistung',
				default: solar('battery_instantaneous_power')
			},
			{ key: 'battery_level', label: 'Batterie Ladestand', default: solar('battery_soe') }
		]
	},
	heat_pump: {
		label: 'Wärmepumpe',
		description: 'Warmwasser, Vorlauf, Rücklauf, Außentemperatur und Betrieb',
		icon: 'mdi:heat-pump-outline',
		fields: [
			{
				key: 'water_temp',
				label: 'Warmwasser Ist',
				default: stiebel('warmwasser_isttemperatur')
			},
			{
				key: 'water_target',
				label: 'Warmwasser Soll',
				default: stiebel('warmwasser_solltemperatur')
			},
			{
				key: 'outdoor_temp',
				label: 'Außentemperatur',
				default: stiebel('heizung_aussentemperatur')
			},
			{
				key: 'flow_temp',
				label: 'Vorlauf',
				default: stiebel('heizung_vorlaufisttemperatur')
			},
			{
				key: 'return_temp',
				label: 'Rücklauf',
				default: stiebel('heizung_ruecklaufisttemperatur')
			},
			{
				key: 'buffer_temp',
				label: 'Puffer',
				default: stiebel('heizung_pufferisttemperatur')
			},
			{
				key: 'status',
				label: 'Betriebsstatus (Statuswort)',
				default: 'sensor.modbus_2_inputregisters_32501_betriebsstatus'
			},
			{ key: 'power', label: 'Leistungsaufnahme' }
		]
	},
	schedule: {
		label: 'Warmwasser-Zeitplan',
		description: 'Morgenzeit je Wochentag direkt ändern',
		icon: 'mdi:calendar-clock',
		fields: [
			{ key: 'mon', label: 'Montag', default: morning('1_montag') },
			{ key: 'tue', label: 'Dienstag', default: morning('2_dienstag') },
			{ key: 'wed', label: 'Mittwoch', default: morning('3_mittwoch') },
			{ key: 'thu', label: 'Donnerstag', default: morning('4_donnerstag') },
			{ key: 'fri', label: 'Freitag', default: morning('5_freitag') },
			{ key: 'sat', label: 'Samstag', default: morning('6_samstag') },
			{ key: 'sun', label: 'Sonntag', default: morning('7_sonntag') }
		]
	}
};

TILES.values = {
	label: 'Mehrere Werte',
	description: 'Zwei oder drei Werte nebeneinander, z. B. Ist und Ziel',
	icon: 'mdi:water-thermometer',
	fields: [
		{
			key: 'v1',
			label: 'Wert 1',
			default: stiebel('warmwasser_isttemperatur')
		},
		{
			key: 'v2',
			label: 'Wert 2',
			default: stiebel('warmwasser_solltemperatur')
		},
		{ key: 'v3', label: 'Wert 3' }
	]
};

TILES.chips = {
	label: 'Info-Zeile',
	description: 'Kleine Infos in einer Zeile: Anwesenheit, Temperatur, Müllabfuhr',
	icon: 'mdi:dots-horizontal-circle-outline',
	fields: [
		{ key: 'presence', label: 'Anwesenheit' },
		{ key: 'outdoor', label: 'Außentemperatur', default: stiebel('heizung_aussentemperatur') },
		{ key: 'trash', label: 'Nächste Müllabfuhr', default: 'sensor.trashschedule_0_next_typestext' },
		{
			key: 'trash_days',
			label: 'Tage bis zur Abholung',
			default: 'sensor.trashschedule_0_next_daysleft'
		},
		{ key: 'extra', label: 'Weiterer Wert' }
	]
};

export const isTile = (type: unknown): type is string =>
	typeof type === 'string' && Object.hasOwn(TILES, type);

/** the known entities that exist in this installation */
export function defaultEntities(type: string, states: Record<string, unknown> | undefined) {
	return Object.fromEntries(
		(TILES[type]?.fields ?? [])
			.filter((field) => field.default && states?.[field.default])
			.map((field) => [field.key, field.default as string])
	);
}

export const TILE_SIZES = [
	['small', 'Klein'],
	['', 'Normal'],
	['large', 'Groß']
] as const;

export const BUTTON_SIZES = [
	['small', 'Klein'],
	['', 'Normal'],
	['wide', 'Breit'],
	['large', 'Groß']
] as const;

/** grid placement of an item inside a section */
export function gridSpan(type: string, size?: string): { column: number; row: number } {
	if (type === 'chips') return { column: 4, row: 1 };
	if (isTile(type)) return { column: size === 'large' ? 3 : size === 'small' ? 1 : 2, row: 1 };
	if (type === 'button' && size === 'wide') return { column: 2, row: 1 };
	if (type === 'button' && size === 'large') return { column: 2, row: 2 };
	return { column: 1, row: 1 };
}

/** calm accent colours offered in the dialog */
export const COLORS = [
	['rgb(94, 200, 216)', 'Türkis'],
	['rgb(110, 160, 240)', 'Blau'],
	['rgb(110, 205, 150)', 'Grün'],
	['rgb(245, 190, 80)', 'Gelb'],
	['rgb(236, 130, 100)', 'Rot'],
	['rgb(176, 148, 232)', 'Violett']
] as const;

export const ICONS = [
	'mdi:fan',
	'mdi:solar-power',
	'mdi:heat-pump-outline',
	'mdi:water-thermometer',
	'mdi:thermometer',
	'mdi:home',
	'mdi:lightning-bolt',
	'mdi:calendar-clock'
];

/** alignment of the tiles inside a section (justify-content of the grid) */
export const ALIGN_CSS: Record<string, string> = {
	'': 'start',
	start: 'start',
	center: 'center',
	end: 'end',
	between: 'space-between'
};

/** height of a tile that spans `rows` grid rows (one row is about 3.85rem, gap 0.4rem) */
export function rowsToRem(rows: number): string {
	return `calc(${rows} * 3.85rem + ${rows - 1} * 0.4rem)`;
}
