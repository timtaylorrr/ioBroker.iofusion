<script lang="ts">
	import { editMode, refreshDashboard } from '$lib/Stores';

	let { item }: { item: any } = $props();

	// px per rem, tile column width 14.5rem, row 3.85rem, gap 0.4rem (see Index.svelte)
	const COL = 14.5;
	const ROW = 3.85;
	const GAP = 0.4;

	let start: { x: number; y: number; cols: number; rows: number; rem: number } | undefined;
	let label = $state('');

	function current(el: HTMLElement) {
		const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
		const box = el.getBoundingClientRect();
		const cols = Math.max(1, Math.round((box.width / rem + GAP) / (COL + GAP)));
		const rows = Math.max(1, Math.round((box.height / rem + GAP) / (ROW + GAP)));
		return { rem, cols, rows };
	}

	function down(event: PointerEvent) {
		event.preventDefault();
		event.stopPropagation();
		const el = (event.currentTarget as HTMLElement).parentElement as HTMLElement;
		const now = current(el);
		start = { x: event.clientX, y: event.clientY, ...now };
		label = `${now.cols} × ${now.rows}`;
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
	}

	function size(event: PointerEvent) {
		if (!start) return { cols: 1, rows: 1 };
		const dx = (event.clientX - start.x) / start.rem;
		const dy = (event.clientY - start.y) / start.rem;
		const cols = Math.max(1, Math.min(12, Math.round(start.cols + dx / (COL + GAP))));
		const rows = Math.max(1, Math.min(12, Math.round(start.rows + dy / (ROW + GAP))));
		return { cols, rows };
	}

	function move(event: PointerEvent) {
		if (!start) return;
		const { cols, rows } = size(event);
		label = `${cols} × ${rows}`;
		// live preview, saved on release
		item.tile_cols = cols;
		item.tile_rows = rows;
	}

	function up(event: PointerEvent) {
		if (!start) return;
		const { cols, rows } = size(event);
		start = undefined;
		label = '';
		item.tile_cols = cols;
		item.tile_rows = rows;
		refreshDashboard();
	}
</script>

{#if $editMode && item?.type && item.type !== 'chips'}
	<div
		class="handle"
		role="slider"
		aria-label="Größe ändern"
		aria-valuenow={item?.tile_cols ?? 0}
		tabindex="-1"
		onpointerdown={down}
		onpointermove={move}
		onpointerup={up}
		onpointercancel={up}
		title="Ziehen, um die Größe zu ändern"
	>
		<svg viewBox="0 0 10 10" width="100%" height="100%" aria-hidden="true">
			<path d="M9 3 L3 9 M9 6 L6 9" stroke="currentColor" stroke-width="1.2" fill="none" />
		</svg>
		{#if label}<span class="label">{label}</span>{/if}
	</div>
{/if}

<style>
	.handle {
		position: absolute;
		right: 0;
		bottom: 0;
		/* touch area 2.75rem; the visible corner is the ::before */
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		box-sizing: border-box;
		color: white;
		background: none;
		cursor: nwse-resize;
		touch-action: none;
		z-index: 20;
	}

	.handle::before {
		content: '';
		position: absolute;
		right: 0.15rem;
		bottom: 0.15rem;
		width: 1.35rem;
		height: 1.35rem;
		border-radius: 0.4rem;
		background: rgba(0, 0, 0, 0.55);
	}

	.handle svg {
		position: absolute;
		right: 0.35rem;
		bottom: 0.35rem;
		width: 0.95rem;
		height: 0.95rem;
	}

	.label {
		position: absolute;
		right: 1.9rem;
		bottom: 0.15rem;
		white-space: nowrap;
		font-size: 0.75rem;
		padding: 0.1rem 0.4rem;
		border-radius: 0.3rem;
		background: rgba(0, 0, 0, 0.75);
	}
</style>
