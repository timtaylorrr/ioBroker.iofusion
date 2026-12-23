import { mkdtemp, readdir, readFile, rm, writeFile } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BrokenDashboardError, KEEP, saveDashboard } from './saveDashboard';

const full = { views: [{ sections: [{ items: [{ id: 1 }] }] }] };
let dir: string;
beforeEach(async () => (dir = await mkdtemp(join(tmpdir(), 'iofusion-'))));
afterEach(() => rm(dir, { recursive: true, force: true }));

const copies = async () => (await readdir(dir)).filter((name) => name.includes('.save-')).sort();

describe('saving the dashboard', () => {
	it('keeps a copy of the previous version, at most ten', async () => {
		await saveDashboard(dir, full);
		expect(await copies()).toEqual([]);
		await saveDashboard(dir, { views: [] }, new Date(1000));
		expect(await readFile(join(dir, (await copies())[0]), 'utf8')).toContain('id: 1');
		for (let i = 2; i < KEEP + 5; i++) await saveDashboard(dir, full, new Date(i * 1000));
		expect(await copies()).toHaveLength(KEEP);
	});

	it('does not replace a damaged file with an empty dashboard', async () => {
		const file = join(dir, 'dashboard.yaml');
		await writeFile(file, 'views: [ {');
		await expect(saveDashboard(dir, { views: [] })).rejects.toThrow(BrokenDashboardError);
		expect(await readFile(file, 'utf8')).toBe('views: [ {');
		await saveDashboard(dir, full);
		expect(await readFile(join(dir, (await copies())[0]), 'utf8')).toBe('views: [ {');
	});
});
