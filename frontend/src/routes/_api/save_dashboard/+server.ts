import { json, error } from '@sveltejs/kit';
import { BrokenDashboardError, saveDashboard } from '$lib/server/saveDashboard';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request }) => {
	const body = await request.json();

	try {
		await saveDashboard(process.env.DATA_DIR || './data', body);
		return json({ message: 'saved' });
	} catch (err: any) {
		error(err instanceof BrokenDashboardError ? 409 : 500, err.message);
	}
};
