/** Pure calculations for the large tiles. Unknown in, unknown out - never invent values. */

export type Entity =
	{ state?: string; last_updated?: string; attributes?: Record<string, any> } | undefined;

export const STALE_AFTER_MS = 15 * 60 * 1000;

/** numeric value of an entity, undefined if missing, unknown or unavailable */
export function num(entity: Entity): number | undefined {
	const raw = entity?.state;
	if (raw === undefined || raw === null || String(raw).trim() === '') return undefined;
	const value = Number(raw);
	return Number.isFinite(value) ? value : undefined;
}

/** true if even the newest of all values is older than 15 minutes (or there are none) */
export function isStale(entities: Entity[], now: number): boolean {
	const newest = Math.max(
		0,
		...entities
			.filter((e) => e && e.state !== 'unavailable' && e.state !== 'unknown')
			.map((e) => Date.parse(e?.last_updated ?? '') || 0)
	);
	return now - newest > STALE_AFTER_MS;
}

/** seconds per turn of the fan wheel; 0 = stands still, undefined = stage unknown */
export function fanDuration(stage: number | undefined): number | undefined {
	if (stage === undefined) return undefined;
	if (stage <= 0) return 0;
	return [7, 4.5, 2.8][Math.min(Math.round(stage), 3) - 1] ?? 7;
}

export const IDLE_WATTS = 10;

/** seconds per dot interval on a flow line, undefined = nothing flows */
export function flowDuration(watts: number | undefined): number | undefined {
	if (watts === undefined || watts < IDLE_WATTS) return undefined;
	return Math.round(Math.min(3.5, Math.max(0.8, 5.5 - 1.3 * Math.log10(watts))) * 100) / 100;
}

export interface EnergyInput {
	ac?: number;
	dc?: number;
	/** SolarEdge meter: negative = import from grid */
	meter?: number;
	/** positive = charging */
	battery?: number;
	/** false if no battery entity is configured (then it counts as 0) */
	hasBattery: boolean;
}

export type FlowKey =
	'pvHouse' | 'pvBattery' | 'pvGrid' | 'batteryHouse' | 'gridHouse' | 'gridBattery';

export interface EnergyResult {
	pv?: number;
	/** positive = import */
	grid?: number;
	house?: number;
	/** positive = charging */
	battery?: number;
	flows: Partial<Record<FlowKey, number>>;
}

export function energyFlows({ ac, dc, meter, battery, hasBattery }: EnergyInput): EnergyResult {
	const batt = hasBattery ? battery : 0;
	// DC coupled battery: the DC side of the inverter is PV minus what goes into the battery
	const pv = dc !== undefined && batt !== undefined ? Math.max(0, dc + batt) : undefined;
	const grid = meter !== undefined ? -meter || 0 : undefined;
	const house = ac !== undefined && meter !== undefined ? Math.max(0, ac - meter) : undefined;
	const result: EnergyResult = { pv, grid, house, battery: batt, flows: {} };
	if (pv === undefined || batt === undefined || grid === undefined || house === undefined) {
		return result;
	}

	const charge = Math.max(batt, 0);
	const discharge = Math.max(-batt, 0);
	const imported = Math.max(grid, 0);
	const exported = Math.max(-grid, 0);

	const pvBattery = Math.min(pv, charge);
	const gridBattery = Math.min(imported, charge - pvBattery);
	const pvGrid = Math.min(exported, pv - pvBattery);
	const pvHouse = Math.min(pv - pvBattery - pvGrid, house);
	const batteryHouse = Math.min(discharge, house - pvHouse);
	const gridHouse = Math.min(imported - gridBattery, house - pvHouse - batteryHouse);
	result.flows = { pvHouse, pvBattery, pvGrid, batteryHouse, gridHouse, gridBattery };
	return result;
}

export function formatPower(watts: number | undefined, locale = 'de-DE'): string {
	if (watts === undefined) return '–';
	const abs = Math.abs(watts);
	if (abs >= 1000) {
		return `${(abs / 1000).toLocaleString(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} kW`;
	}
	return `${Math.round(abs)} W`;
}

export function formatNumber(value: number | undefined, unit: string, digits = 1): string {
	if (value === undefined) return '–';
	const text = value.toLocaleString('de-DE', {
		maximumFractionDigits: digits,
		minimumFractionDigits: digits
	});
	return unit === '°' ? `${text}°` : `${text} ${unit}`;
}

/**
 * Stiebel ISG status word (modbus register 2501), only the bits the tile shows.
 */
export function heatPumpStatus(word: number | undefined): string[] | undefined {
	if (word === undefined || word < 0) return undefined;
	const bit = (n: number) => (word & (1 << n)) !== 0;
	return [
		bit(6) && 'Verdichter',
		bit(4) && 'Heizen',
		bit(5) && 'Warmwasser',
		bit(8) && 'Kühlen',
		bit(3) && 'Heizstab',
		bit(9) && 'Abtauen'
	].filter(Boolean) as string[];
}

/** "HH:MM" inside the allowed window, else undefined */
export function validTime(value: string, min = '03:00', max = '15:00'): string | undefined {
	const match = /^(\d{1,2}):([0-5]\d)$/.exec(value.trim());
	if (!match || Number(match[1]) > 23) return undefined;
	const text = `${match[1].padStart(2, '0')}:${match[2]}`;
	return text >= min && text <= max ? text : undefined;
}

/** optional hint per tile: "if <value> <op> <value> then colour + text" */
export interface AlertRule {
	entity?: string;
	op?: 'above' | 'below' | 'equals' | 'stale';
	/** compare value; minutes for 'stale' */
	value?: string;
	color?: string;
	text?: string;
}

/** A missing or unavailable value never triggers a comparison, but counts as "no new data". */
export function alertActive(rule: AlertRule | undefined, entity: Entity, now: number): boolean {
	if (!rule?.entity || !rule.op) return false;
	const state = entity?.state;
	const known = state !== undefined && !['unknown', 'unavailable', ''].includes(state);
	const limit = Number(String(rule.value ?? '').replace(',', '.'));
	const hasLimit = String(rule.value ?? '').trim() !== '' && Number.isFinite(limit);

	if (rule.op === 'stale') {
		const updated = Date.parse(entity?.last_updated ?? '') || 0;
		const minutes = hasLimit && limit > 0 ? limit : 15;
		return !known || now - updated > minutes * 60_000;
	}
	if (!known) return false;
	if (rule.op === 'equals') {
		const wanted = String(rule.value ?? '')
			.trim()
			.toLowerCase();
		if (!wanted) return false;
		return hasLimit && num(entity) !== undefined
			? num(entity) === limit
			: state.toLowerCase() === wanted;
	}
	const value = num(entity);
	if (value === undefined || !hasLimit) return false;
	return rule.op === 'above' ? value > limit : value < limit;
}

export function pickupText(days: number | undefined): string {
	if (days === undefined || days < 0) return '';
	if (days === 0) return 'heute';
	return days === 1 ? 'morgen' : `in ${days} Tagen`;
}

export function presenceText(state: string | undefined): string | undefined {
	if (state === undefined || ['unknown', 'unavailable', ''].includes(state)) return undefined;
	if (['on', 'true', 'home'].includes(state.toLowerCase())) return 'Zuhause';
	if (['off', 'false', 'not_home'].includes(state.toLowerCase())) return 'Abwesend';
	return state;
}

/** colour for a temperature: blue at 0 °C and below, through teal and amber to orange at 30 °C and above */
export function temperatureColor(value: number | undefined): string {
	if (value === undefined) return 'rgb(148, 163, 184)';
	const t = Math.min(1, Math.max(0, value / 30));
	const hue = Math.round(215 - t * 190); // 215 (blue) -> 25 (orange)
	return `hsl(${hue} 78% 64%)`;
}
