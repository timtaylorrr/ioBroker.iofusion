<script lang="ts">
	import { states, timer } from '$lib/Stores';
	import { TILES } from './definitions';
	import { fanDuration, formatNumber, formatPower, isStale, num } from './logic';

	let { sel, preview = false, card: Card }: { sel: any; preview?: boolean; card: any } = $props();

	let entity = $derived((key: string) => $states?.[sel?.entities?.[key]]);
	let value = $derived((key: string) => num(entity(key)));

	let stale = $derived(
		isStale(
			TILES.ventilation.fields.map((f) => entity(f.key)),
			$timer.getTime()
		)
	);
	let stage = $derived(stale ? undefined : value('stage'));
	let duration = $derived(fanDuration(stage));
	let days = $derived(stale ? undefined : value('filter_days'));

	const corners = [
		{ key: 'outdoor', label: 'Außen', x: 8, y: 0, anchor: 'start' },
		{ key: 'supply', label: 'Zuluft', x: 392, y: 0, anchor: 'end' },
		{ key: 'exhaust', label: 'Fortluft', x: 8, y: 262, anchor: 'start' },
		{ key: 'extract', label: 'Abluft', x: 392, y: 262, anchor: 'end' }
	];

	// fresh air runs along the top to the house, used air along the bottom to the outside
	const arrows = [
		{ d: 'M 56 84 Q 66 124 98 138', warm: false },
		{ d: 'M 302 138 Q 334 124 344 84', warm: false },
		{ d: 'M 344 250 Q 334 210 302 196', warm: true },
		{ d: 'M 98 196 Q 66 210 56 250', warm: true }
	];

	let subtitle = $derived(
		stale
			? 'keine Daten'
			: `${stage === undefined ? 'Stufe –' : stage === 0 ? 'Aus' : `Stufe ${stage}`} · ${formatPower(value('power'))}`
	);

	const read = (key: string) => (stale ? undefined : value(key));
</script>

<Card
	icon={sel?.icon || 'mdi:fan'}
	title={sel?.name || 'Lüftung'}
	{subtitle}
	color={sel?.color || 'rgb(94, 200, 216)'}
	muted={stale || !duration}
	{preview}
>
	<svg viewBox="0 0 400 334" role="img" aria-label="Lüftung, {subtitle}">
		{#each arrows as arrow (arrow.d)}
			<path class="air" class:warm={arrow.warm} d={arrow.d} marker-end="none" />
		{/each}
		<path class="head" d="M 90 131 L 99 138 L 89 143" />
		<path class="head" d="M 339 93 L 344 83 L 350 92" />
		<path class="head warm" d="M 310 191 L 301 196 L 311 203" />
		<path class="head warm" d="M 61 241 L 56 251 L 50 242" />

		<circle class="housing" cx="200" cy="167" r="94" />
		<g
			class="wheel"
			class:idle={!duration}
			style:animation-duration="{duration || 1}s"
			style:animation-play-state={duration ? 'running' : 'paused'}
		>
			{#each [0, 1, 2, 3, 4, 5, 6] as blade (blade)}
				<path
					class="blade"
					transform="rotate({(blade * 360) / 7} 200 167)"
					d="M 204 149 C 196 118 208 88 236 85 C 252 92 260 104 263 116 C 236 118 216 132 214 156 Z"
				/>
			{/each}
			<circle class="hub" cx="200" cy="167" r="22" />
			<circle class="pin" cx="200" cy="167" r="6" />
		</g>

		{#each corners as c (c.key)}
			<g text-anchor={c.anchor}>
				<text class="label" x={c.x} y={c.y + 14}>{c.label}</text>
				<text class="temp" x={c.x} y={c.y + 44}>{formatNumber(read(`${c.key}_temp`), '°')}</text>
				{#if sel?.entities?.[`${c.key}_humidity`]}
					<text class="label" x={c.x} y={c.y + 65}>
						{formatNumber(read(`${c.key}_humidity`), '%', 0)}
					</text>
				{/if}
			</g>
		{/each}
	</svg>

	{#if sel?.entities?.filter_days && !preview}
		<div class="filter" class:low={days !== undefined && days <= 14}>
			<span>Filter</span>
			<span class="bar">
				<span style:width="{Math.max(0, Math.min(100, ((days ?? 0) / 180) * 100))}%"></span>
			</span>
			<span>{days === undefined ? '–' : `${Math.round(days)} Tage`}</span>
		</div>
	{/if}
</Card>

<style>
	svg {
		display: block;
		width: 100%;
		max-height: var(--preview-height, none);
		font-family: inherit;
	}

	.label {
		fill: var(--theme-button-state-color-off, rgba(230, 234, 242, 0.62));
		font-size: 15px;
	}

	.temp {
		fill: currentColor;
		font-size: 27px;
		font-weight: 600;
	}

	.air,
	.head {
		fill: none;
		stroke: var(--accent);
		stroke-width: 2.5;
		stroke-linecap: round;
		stroke-linejoin: round;
		opacity: 0.55;
	}

	.warm {
		stroke: rgb(236, 156, 100);
	}

	.housing {
		fill: color-mix(in srgb, var(--accent) 7%, transparent);
		stroke: color-mix(in srgb, var(--accent) 28%, transparent);
		stroke-width: 2;
	}

	.wheel {
		transform-origin: 200px 167px;
		animation: spin linear infinite;
	}

	.blade {
		fill: var(--accent);
		opacity: 0.85;
	}

	.idle .blade {
		fill: rgb(148, 163, 184);
		opacity: 0.55;
	}

	.hub {
		fill: #1b2330;
		stroke: rgba(255, 255, 255, 0.25);
		stroke-width: 2;
	}

	.pin {
		fill: rgba(255, 255, 255, 0.45);
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.wheel {
			animation: none;
		}
	}

	.filter {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 0.7rem;
		margin-top: 0.8rem;
		font-size: 0.82rem;
		color: var(--theme-button-state-color-off, rgba(230, 234, 242, 0.62));
	}

	.bar {
		height: 0.35rem;
		border-radius: 1rem;
		background: rgba(255, 255, 255, 0.08);
		overflow: hidden;
	}

	.bar span {
		display: block;
		height: 100%;
		border-radius: inherit;
		background: var(--accent);
	}

	.low .bar span {
		background: rgb(236, 156, 100);
	}

	.low {
		color: rgb(236, 156, 100);
	}
</style>
