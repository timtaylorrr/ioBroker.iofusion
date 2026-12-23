<script lang="ts">
	import Icon from '@iconify/svelte';
	import { states, timer } from '$lib/Stores';
	import { TILES } from './definitions';
	import {
		energyFlows,
		flowDuration,
		formatPower,
		isStale,
		num,
		IDLE_WATTS,
		type FlowKey
	} from './logic';

	let { sel, preview = false, card: Card }: { sel: any; preview?: boolean; card: any } = $props();

	let entity = $derived((key: string) => $states?.[sel?.entities?.[key]]);
	let stale = $derived(
		isStale(
			TILES.energy_flow.fields.map((f) => entity(f.key)),
			$timer.getTime()
		)
	);
	let read = $derived((key: string) => (stale ? undefined : num(entity(key))));
	let hasBattery = $derived(!!sel?.entities?.battery_power);

	let energy = $derived(
		energyFlows({
			ac: read('ac_power'),
			dc: read('dc_power'),
			meter: read('grid_power'),
			battery: read('battery_power'),
			hasBattery
		})
	);
	let level = $derived(read('battery_level'));

	const PATHS: Record<FlowKey, { d: string; from: string; x: number; y: number }> = {
		pvHouse: { d: 'M 222 100 C 222 160 260 176 316 176', from: 'pv', x: 262, y: 140 },
		pvGrid: { d: 'M 178 100 C 178 160 140 176 84 176', from: 'pv', x: 138, y: 140 },
		pvBattery: { d: 'M 200 104 L 200 266', from: 'pv', x: 200, y: 160 },
		gridHouse: { d: 'M 84 188 L 316 188', from: 'grid', x: 136, y: 188 },
		batteryHouse: { d: 'M 222 270 C 222 216 260 200 316 200', from: 'battery', x: 262, y: 240 },
		gridBattery: { d: 'M 84 200 C 140 200 178 216 178 270', from: 'grid', x: 138, y: 240 }
	};
	const keys = Object.keys(PATHS) as FlowKey[];

	let active = $derived(keys.filter((key) => (energy.flows[key] ?? 0) >= IDLE_WATTS));

	let nodes = $derived(
		[
			{
				id: 'pv',
				label: 'Solar',
				icon: 'mdi:solar-power',
				x: 200,
				y: 68,
				value: formatPower(energy.pv),
				on: (energy.pv ?? 0) >= IDLE_WATTS
			},
			{
				id: 'grid',
				label:
					energy.grid === undefined || Math.abs(energy.grid) < IDLE_WATTS
						? 'Netz'
						: energy.grid > 0
							? 'Netzbezug'
							: 'Einspeisung',
				icon: 'mdi:transmission-tower',
				x: 48,
				y: 188,
				value: formatPower(energy.grid),
				on: Math.abs(energy.grid ?? 0) >= IDLE_WATTS
			},
			{
				id: 'house',
				label: 'Haus',
				icon: 'mdi:home',
				x: 352,
				y: 188,
				value: formatPower(energy.house),
				on: (energy.house ?? 0) >= IDLE_WATTS
			},
			{
				id: 'battery',
				label: level === undefined ? 'Batterie' : `Batterie ${Math.round(level)} %`,
				icon:
					level === undefined
						? 'mdi:battery-unknown'
						: level < 10
							? 'mdi:battery-outline'
							: level >= 95
								? 'mdi:battery'
								: `mdi:battery-${Math.round(level / 10) * 10}`,
				x: 200,
				y: 302,
				value: formatPower(energy.battery),
				on: Math.abs(energy.battery ?? 0) >= IDLE_WATTS
			}
		].filter((node) => node.id !== 'battery' || hasBattery || sel?.entities?.battery_level)
	);

	let subtitle = $derived(
		stale ? 'keine Daten' : `Haus ${formatPower(energy.house)} · Solar ${formatPower(energy.pv)}`
	);
</script>

<Card
	icon={sel?.icon || 'mdi:solar-power'}
	title={sel?.name || 'Energiefluss'}
	{subtitle}
	color={sel?.color || 'rgb(245, 190, 80)'}
	muted={stale}
	{preview}
>
	<svg viewBox="0 0 400 372" role="img" aria-label="Energiefluss, {subtitle}">
		{#each keys as key (key)}
			{#if hasBattery || !/attery/.test(key)}
				<path class="line" d={PATHS[key].d} />
			{/if}
		{/each}
		{#each active as key (key)}
			<path class="line on {PATHS[key].from}" d={PATHS[key].d} />
			<path
				class="dots {PATHS[key].from}"
				d={PATHS[key].d}
				style:animation-duration="{flowDuration(energy.flows[key])}s"
			>
				<title>{formatPower(energy.flows[key])}</title>
			</path>
		{/each}

		{#each nodes as node (node.id)}
			<g class="node {node.id}" class:on={node.on}>
				<circle class="back" cx={node.x} cy={node.y} r="36" />
				<circle class="ring" cx={node.x} cy={node.y} r="36" />
				{#if node.id === 'battery' && level !== undefined}
					<circle
						class="soc"
						cx={node.x}
						cy={node.y}
						r="36"
						pathLength="100"
						stroke-dasharray="{Math.max(0, Math.min(100, level))} 100"
						transform="rotate(-90 {node.x} {node.y})"
					/>
				{/if}
				<svg x={node.x - 13} y={node.y - 27} width="26" height="26">
					<Icon icon={node.icon} width="26" height="26" />
				</svg>
				<text class="value" x={node.x} y={node.y + 17}>{node.value}</text>
				<text
					class="label"
					x={node.id === 'battery' ? node.x : node.x}
					y={node.id === 'pv' ? node.y - 46 : node.y + 57}>{node.label}</text
				>
			</g>
		{/each}
	</svg>
</Card>

<style>
	svg {
		display: block;
		width: 100%;
		max-height: var(--preview-height, none);
		overflow: visible;
		font-family: inherit;
	}

	.line {
		fill: none;
		stroke: rgba(255, 255, 255, 0.1);
		stroke-width: 2;
	}

	.line.on {
		opacity: 0.35;
		stroke: var(--c);
	}

	.dots {
		fill: none;
		stroke: var(--c);
		stroke-width: 7;
		stroke-linecap: round;
		stroke-dasharray: 0.1 36;
		animation: flow linear infinite;
	}

	@keyframes flow {
		to {
			stroke-dashoffset: -36.1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.dots {
			animation: none;
		}
	}

	.pv {
		--c: rgb(245, 190, 80);
	}

	.grid {
		--c: rgb(110, 160, 240);
	}

	.house {
		--c: rgb(230, 234, 242);
	}

	.battery {
		--c: rgb(110, 205, 150);
	}

	.back {
		fill: #161d29;
	}

	.ring {
		fill: none;
		stroke: rgba(255, 255, 255, 0.14);
		stroke-width: 2;
	}

	.node.on .ring {
		stroke: var(--c);
		fill: color-mix(in srgb, var(--c) 10%, transparent);
	}

	.node.battery .ring {
		stroke: rgba(255, 255, 255, 0.14);
	}

	.soc {
		fill: none;
		stroke: var(--c);
		stroke-width: 3;
		stroke-linecap: round;
	}

	.node {
		color: rgba(230, 234, 242, 0.45);
	}

	.node.on,
	.node.battery {
		color: var(--c);
	}

	text {
		text-anchor: middle;
	}

	.value {
		fill: var(--theme-button-name-color-off, #e6eaf2);
		font-size: 14px;
		font-weight: 600;
	}

	.label {
		fill: var(--theme-button-state-color-off, rgba(230, 234, 242, 0.62));
		font-size: 15px;
	}
</style>
