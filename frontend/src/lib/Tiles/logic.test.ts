import { describe, expect, it } from 'vitest';
import {
	alertActive,
	energyFlows,
	fanDuration,
	flowDuration,
	formatPower,
	heatPumpStatus,
	isStale,
	num,
	pickupText,
	presenceText,
	validTime
} from './logic';

const base = { hasBattery: true };

describe('values', () => {
	it('treats missing and unavailable as unknown', () => {
		for (const state of [undefined, '', 'unknown', 'unavailable']) {
			expect(num({ state })).toBeUndefined();
		}
		expect(num(undefined)).toBeUndefined();
		expect(num({ state: '0' })).toBe(0);
	});

	it('is stale only when the newest value is old', () => {
		const now = Date.parse('2026-12-23T12:00:00Z');
		const old = { state: '1', last_updated: '2026-12-20T00:00:00Z' };
		const fresh = { state: '1', last_updated: '2026-12-23T11:50:00Z' };
		expect(isStale([old, fresh], now)).toBe(false);
		expect(isStale([old, { ...fresh, state: 'unavailable' }], now)).toBe(true);
		expect(isStale([undefined], now)).toBe(true);
	});
});

describe('animation speed', () => {
	it('fan stands at stage 0 and turns faster with higher stages', () => {
		expect(fanDuration(undefined)).toBeUndefined();
		expect(fanDuration(0)).toBe(0);
		expect(fanDuration(1)!).toBeGreaterThan(fanDuration(3)!);
		expect(fanDuration(5)).toBe(fanDuration(3));
	});

	it('nothing moves below 10 W, more power moves faster', () => {
		expect(flowDuration(9)).toBeUndefined();
		expect(flowDuration(undefined)).toBeUndefined();
		expect(flowDuration(50)!).toBeGreaterThan(flowDuration(3000)!);
	});
});

describe('energy flows', () => {
	it('night import (live values)', () => {
		const r = energyFlows({ ...base, ac: 203, dc: 206, meter: -817, battery: 0 });
		expect(r).toMatchObject({ pv: 206, grid: 817, house: 1020 });
		expect(r.flows).toMatchObject({ pvHouse: 206, gridHouse: 814, pvGrid: 0, batteryHouse: 0 });
	});

	it('sun: house, battery and export', () => {
		// 3000 W PV, 1000 W into the battery, 500 W house, 1500 W export
		const r = energyFlows({ ...base, ac: 2000, dc: 2000, meter: 1500, battery: 1000 });
		expect(r).toMatchObject({ pv: 3000, grid: -1500, house: 500 });
		expect(r.flows).toMatchObject({ pvBattery: 1000, pvGrid: 1500, pvHouse: 500, gridHouse: 0 });
	});

	it('discharging battery feeds the house', () => {
		const r = energyFlows({ ...base, ac: 500, dc: 500, meter: 0, battery: -500 });
		expect(r.pv).toBe(0);
		expect(r.flows).toMatchObject({ batteryHouse: 500, pvHouse: 0 });
	});

	it('charging from the grid', () => {
		const r = energyFlows({ ...base, ac: -1000, dc: -1000, meter: -1400, battery: 1000 });
		expect(r.house).toBe(400);
		expect(r.flows).toMatchObject({ gridBattery: 1000, gridHouse: 400 });
	});

	it('shows no flow if a needed value is missing', () => {
		expect(energyFlows({ ...base, ac: 100, dc: 100, meter: -5 })).toMatchObject({
			pv: undefined,
			flows: {}
		});
		expect(energyFlows({ ...base, ac: 100, dc: 100, battery: 0 }).house).toBeUndefined();
		expect(energyFlows({ hasBattery: false, ac: 100, dc: 100, meter: 0 }).flows.pvHouse).toBe(100);
	});
});

describe('formatting and input', () => {
	it('formats power', () => {
		expect(formatPower(undefined)).toBe('–');
		expect(formatPower(78.4)).toBe('78 W');
		expect(formatPower(-2450)).toBe('2,5 kW');
	});

	it('decodes the heat pump status word', () => {
		expect(heatPumpStatus(undefined)).toBeUndefined();
		expect(heatPumpStatus(0)).toEqual([]);
		expect(heatPumpStatus((1 << 6) | (1 << 5))).toEqual(['Verdichter', 'Warmwasser']);
	});

	it('accepts only times the script accepts', () => {
		expect(validTime('9:30')).toBe('09:30');
		for (const bad of ['', '02:59', '15:01', '24:00', '09:60'])
			expect(validTime(bad)).toBeUndefined();
	});
});

describe('tile hint', () => {
	const now = Date.parse('2026-12-23T12:00:00Z');
	const entity = { state: '38', last_updated: '2026-12-23T11:00:00Z' };

	it('compares values', () => {
		expect(alertActive({ entity: 'x', op: 'below', value: '40' }, entity, now)).toBe(true);
		expect(alertActive({ entity: 'x', op: 'above', value: '40' }, entity, now)).toBe(false);
		expect(alertActive({ entity: 'x', op: 'equals', value: 'On' }, { state: 'on' }, now)).toBe(
			true
		);
		expect(alertActive({ entity: 'x', op: 'below', value: '' }, entity, now)).toBe(false);
		expect(alertActive(undefined, entity, now)).toBe(false);
	});

	it('does not invent values, but reports missing data', () => {
		const gone = { state: 'unavailable' };
		expect(alertActive({ entity: 'x', op: 'below', value: '40' }, gone, now)).toBe(false);
		expect(alertActive({ entity: 'x', op: 'stale', value: '30' }, gone, now)).toBe(true);
		expect(alertActive({ entity: 'x', op: 'stale', value: '30' }, entity, now)).toBe(true);
		expect(alertActive({ entity: 'x', op: 'stale', value: '90' }, entity, now)).toBe(false);
	});
});

describe('info chips', () => {
	it('words pickup and presence, leaves unknown out', () => {
		expect(pickupText(0)).toBe('heute');
		expect(pickupText(1)).toBe('morgen');
		expect(pickupText(5)).toBe('in 5 Tagen');
		expect(pickupText(undefined)).toBe('');
		expect(presenceText('on')).toBe('Zuhause');
		expect(presenceText('unavailable')).toBeUndefined();
		expect(presenceText('2 Personen')).toBe('2 Personen');
	});
});

import { temperatureColor } from './logic';
describe('temperatureColor', () => {
	it('is blue when cold, orange when hot, grey when unknown', () => {
		expect(temperatureColor(-5)).toBe('hsl(215 78% 64%)');
		expect(temperatureColor(30)).toBe('hsl(25 78% 64%)');
		expect(temperatureColor(45)).toBe('hsl(25 78% 64%)');
		expect(temperatureColor(15)).toBe('hsl(120 78% 64%)');
		expect(temperatureColor(undefined)).toBe('rgb(148, 163, 184)');
	});
});
