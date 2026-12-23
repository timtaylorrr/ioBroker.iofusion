<script lang="ts">
	import { states, timer } from '$lib/Stores';
	import { TILES } from './definitions';
	import { formatNumber, heatPumpStatus, isStale, num } from './logic';

	let { sel, preview = false, card: Card }: { sel: any; preview?: boolean; card: any } = $props();

	let entity = $derived((key: string) => $states?.[sel?.entities?.[key]]);
	let stale = $derived(
		isStale(
			TILES.heat_pump.fields.map((f) => entity(f.key)),
			$timer.getTime()
		)
	);
	let read = $derived((key: string) => (stale ? undefined : num(entity(key))));

	let water = $derived(read('water_temp'));
	let target = $derived(read('water_target'));
	let status = $derived(heatPumpStatus(read('status')));
	let running = $derived(!!status?.length);

	// gauge: 270 degrees from 20 to 60 degrees Celsius
	const position = (t: number) => Math.max(0, Math.min(1, (t - 20) / 40)) * 75;

	let values = $derived(
		(
			[
				['outdoor_temp', 'Außen'],
				['flow_temp', 'Vorlauf'],
				['return_temp', 'Rücklauf'],
				['buffer_temp', 'Puffer']
			] as const
		)
			.filter(([key]) => read(key) !== undefined)
			.map(([key, label]) => ({ label, text: formatNumber(read(key), '°') }))
	);
	let power = $derived(read('power'));

	let subtitle = $derived(
		stale ? 'keine Daten' : !status ? 'Status unbekannt' : status.join(' · ') || 'Bereit'
	);
</script>

<Card
	icon={sel?.icon || 'mdi:heat-pump-outline'}
	title={sel?.name || 'Wärmepumpe'}
	{subtitle}
	color={sel?.color || 'rgb(236, 130, 100)'}
	muted={stale || !running}
	{preview}
>
	<svg viewBox="0 0 400 214" role="img" aria-label="Warmwasser {formatNumber(water, '°')}">
		<g transform="rotate(135 200 112)">
			<circle class="track" cx="200" cy="112" r="96" pathLength="100" />
			{#if water !== undefined}
				<circle
					class="fill"
					cx="200"
					cy="112"
					r="96"
					pathLength="100"
					stroke-dasharray="{position(water)} 100"
				/>
			{/if}
		</g>
		{#if target !== undefined}
			<line
				class="mark"
				x1="200"
				y1="6"
				x2="200"
				y2="26"
				transform="rotate({position(target) * 3.6 - 135} 200 112)"
			/>
		{/if}
		<text class="label" x="200" y="78">Warmwasser</text>
		<text class="big" x="200" y="128">{formatNumber(water, '°')}</text>
		<text class="label" x="200" y="156">Soll {formatNumber(target, '°', 0)}</text>
	</svg>

	{#if !preview && (values.length || power !== undefined)}
		<dl>
			{#each values as item (item.label)}
				<div>
					<dt>{item.label}</dt>
					<dd>{item.text}</dd>
				</div>
			{/each}
			{#if power !== undefined}
				<div>
					<dt>Leistung</dt>
					<dd>
						{formatNumber(power, entity('power')?.attributes?.unit_of_measurement ?? 'kW')}
					</dd>
				</div>
			{/if}
		</dl>
	{/if}
</Card>

<style>
	svg {
		display: block;
		width: 100%;
		max-height: var(--preview-height, none);
		font-family: inherit;
		text-anchor: middle;
	}

	.track,
	.fill {
		fill: none;
		stroke-width: 12;
		stroke-linecap: round;
	}

	.track {
		stroke: rgba(255, 255, 255, 0.08);
		stroke-dasharray: 75 100;
	}

	.fill {
		stroke: var(--accent);
	}

	.mark {
		stroke: currentColor;
		stroke-width: 3;
		stroke-linecap: round;
	}

	.label {
		fill: var(--theme-button-state-color-off, rgba(230, 234, 242, 0.62));
		font-size: 15px;
	}

	.big {
		fill: currentColor;
		font-size: 46px;
		font-weight: 600;
	}

	dl {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(4.5rem, 1fr));
		gap: 0.5rem;
		margin: 0.6rem 0 0;
		text-align: center;
	}

	dt {
		font-size: 0.78rem;
		color: var(--theme-button-state-color-off, rgba(230, 234, 242, 0.62));
	}

	dd {
		margin: 0.1rem 0 0;
		font-size: 1.05rem;
		font-weight: 600;
	}
</style>
