import { j as json, e as error } from '../../../../chunks/exports.js-Bd3l1EgL.js';
import { d as dump, l as load } from '../../../../chunks/js-yaml.js-BMpLS0W5.js';
import { readFile, copyFile, readdir, unlink, writeFile, rename } from 'fs/promises';
import '../../../../chunks/utils.js-D2UuUCQ3.js';

// src/lib/server/saveDashboard.ts
var PREFIX = "dashboard.yaml.save-";
var hasContent = (entry) => !!entry?.items?.length || !!entry?.sections?.some(hasContent);
/** an empty page must not replace a file that nobody could read */
var BrokenDashboardError = class extends Error {};
/**
* Writes dashboard.yaml. The previous version is copied first; a damaged file is
* not overwritten by an empty dashboard.
*/
async function saveDashboard(dir, body, now = /* @__PURE__ */ new Date()) {
	const data = dump(body);
	const file = `${dir}/dashboard.yaml`;
	const previous = await readFile(file, "utf8").catch((error) => {
		if (error.code === "ENOENT") return void 0;
		throw error;
	});
	if (previous?.trim()) {
		let readable = false;
		try {
			const parsed = load(previous);
			readable = typeof parsed === "object" && parsed !== null;
		} catch {}
		if (!readable && !body?.views?.some(hasContent)) throw new BrokenDashboardError("dashboard.yaml is damaged and was not overwritten with an empty dashboard");
		await copyFile(file, `${dir}/${PREFIX}${now.toISOString().replace(/[:.]/g, "-")}`);
		const copies = (await readdir(dir)).filter((name) => name.startsWith(PREFIX)).sort();
		for (const name of copies.slice(0, -10)) await unlink(`${dir}/${name}`);
	}
	await writeFile(`${file}.tmp`, data);
	await rename(`${file}.tmp`, file);
}
// src/routes/_api/save_dashboard/+server.ts
var POST = async ({ request }) => {
	const body = await request.json();
	try {
		await saveDashboard(process.env.DATA_DIR || "./data", body);
		return json({ message: "saved" });
	} catch (err) {
		error(err instanceof BrokenDashboardError ? 409 : 500, err.message);
	}
};

export { POST };
//# sourceMappingURL=_server.ts.js-PcVKzIq4.js.map
