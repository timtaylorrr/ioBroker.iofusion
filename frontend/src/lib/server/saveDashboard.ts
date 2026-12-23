import { copyFile, readdir, readFile, rename, unlink, writeFile } from 'fs/promises';
import * as yaml from 'js-yaml';

/** copies of earlier versions that are kept next to dashboard.yaml */
export const KEEP = 10;
const PREFIX = 'dashboard.yaml.save-';

const hasContent = (entry: any): boolean =>
	!!entry?.items?.length || !!entry?.sections?.some(hasContent);

/** an empty page must not replace a file that nobody could read */
export class BrokenDashboardError extends Error {}

/**
 * Writes dashboard.yaml. The previous version is copied first; a damaged file is
 * not overwritten by an empty dashboard.
 */
export async function saveDashboard(dir: string, body: any, now = new Date()) {
	const data = yaml.dump(body);
	const file = `${dir}/dashboard.yaml`;
	const previous = await readFile(file, 'utf8').catch((error) => {
		if (error.code === 'ENOENT') return undefined;
		throw error;
	});

	if (previous?.trim()) {
		let readable = false;
		try {
			const parsed: any = yaml.load(previous);
			readable = typeof parsed === 'object' && parsed !== null;
		} catch {
			// damaged YAML
		}
		if (!readable && !body?.views?.some(hasContent)) {
			throw new BrokenDashboardError(
				'dashboard.yaml is damaged and was not overwritten with an empty dashboard'
			);
		}
		await copyFile(file, `${dir}/${PREFIX}${now.toISOString().replace(/[:.]/g, '-')}`);
		const copies = (await readdir(dir)).filter((name) => name.startsWith(PREFIX)).sort();
		for (const name of copies.slice(0, -KEEP)) await unlink(`${dir}/${name}`);
	}

	await writeFile(`${file}.tmp`, data);
	await rename(`${file}.tmp`, file);
}
