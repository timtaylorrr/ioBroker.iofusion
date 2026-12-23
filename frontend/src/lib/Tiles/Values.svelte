<script lang="ts">
	import { states } from '$lib/Stores';
	import { formatNumber, num } from './logic';

	let { sel, preview = false, card: Card }: { sel: any; preview?: boolean; card: any } = $props();

	const DEFAULT_LABELS: Record<string, string> = { v1: 'Ist', v2: 'Ziel', v3: 'Wert 3' };

	let values = $derived(
		['v1', 'v2', 'v3']
			.filter((key) => sel?.entities?.[key])
			.map((key) => {
				const entity = $states?.[sel.entities[key]];
				const unit = entity?.attributes?.unit_of_measurement ?? '';
				const value = num(entity);
				// numbers are formatted, texts shown as they are, missing stays "–"
				const text =
					value !== undefined
						? formatNumber(value, unit === '°C' ? '°' : unit, Number.isInteger(value) ? 0 : 1)
						: !entity || ['unknown', 'unavailable', ''].includes(entity.state)
							? '–'
							: entity.state;
				return { key, label: sel?.labels?.[key] || DEFAULT_LABELS[key], text: text.trim() };
			})
	);
</script>

<Card
	icon={sel?.icon || 'mdi:water-thermometer'}
	title={sel?.name || 'Warmwasser'}
	subtitle={values.length ? '' : 'Keine Werte gewählt'}
	color={sel?.color || 'rgb(236, 130, 100)'}
	{preview}
>
	<dl>
		{#each values as value (value.key)}
			<div>
				<dt>{value.label}</dt>
				<dd>{value.text}</dd>
			</div>
		{/each}
	</dl>
</Card>

<style>
	dl {
		display: flex;
		gap: 0.6rem;
		margin: 0;
	}

	div {
		flex: 1;
		min-width: 0;
	}

	dt {
		font-size: 0.78rem;
		color: var(--theme-button-state-color-off, rgba(230, 234, 242, 0.62));
	}

	dd {
		margin: 0.1rem 0 0;
		font-size: clamp(1.1rem, 11cqw, 1.9rem);
		font-weight: 600;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	div:not(:first-child) dd {
		color: color-mix(in srgb, var(--accent) 45%, #fff);
	}
</style>
