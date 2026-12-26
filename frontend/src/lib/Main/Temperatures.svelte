<script lang="ts">
	/** Several temperatures with own names, side by side or one below the other */
	import { editMode, itemHeight, ripple, states } from '$lib/Stores';
	import { openModal } from '$lib/Modals';
	import Ripple from '$lib/Actions/ripple';
	import Icon from '@iconify/svelte';
	import { formatNumber, num, temperatureColor } from '$lib/Tiles/logic';

	let {
		sel,
		sectionName = undefined,
		demo = undefined
	}: {
		sel: any;
		sectionName?: string | undefined;
		demo?: string | undefined;
	} = $props();

	let horizontal = $derived(sel?.layout === 'row');

	let rows = $derived.by(() => {
		const list: { entity_id: string; name: string }[] = (sel?.temps ?? []).filter(
			(item: any) => item?.entity_id
		);
		const source = list.length || !demo ? list : [{ entity_id: demo, name: '' }];
		return source.map((item) => {
			const entity = $states?.[item.entity_id];
			const value = (item as any).preview ?? num(entity);
			return {
				key: item.entity_id,
				name: item.name || entity?.attributes?.friendly_name || item.entity_id,
				value,
				text: value === undefined ? '–' : formatNumber(value, '°C'),
				color: temperatureColor(value)
			};
		});
	});

	// own height like the list tile: grid rows alone do not reserve space
	let heightRows = $derived(
		Number(sel?.tile_rows) >= 1
			? Math.round(Number(sel.tile_rows))
			: horizontal
				? 2
				: Math.max(2, rows.length + (sel?.name ? 1 : 0))
	);

	function handleClick() {
		if ($editMode) {
			openModal(() => import('$lib/Modal/TemperaturesConfig.svelte'), { sel, sectionName });
		}
	}
</script>

<div
	class="container"
	class:horizontal
	tabindex="-1"
	style:cursor={$editMode ? 'pointer' : 'default'}
	style:min-height="calc({$itemHeight}px * {heightRows} + 0.4rem * {heightRows - 1})"
	onclick={handleClick}
	onkeydown={(event) => {
		if ($editMode && (event.key === 'Enter' || event.key === ' ')) {
			event.preventDefault();
			handleClick();
		}
	}}
	role="button"
	use:Ripple={{ ...$ripple, opacity: $editMode ? $ripple.opacity : 0 }}
>
	{#if sel?.name}
		<div class="header">
			<Icon icon="mdi:thermometer" width="1.1rem" height="1.1rem" />{sel.name}
		</div>
	{/if}

	<div class="items">
		{#each rows as row (row.key)}
			<div class="item" style:--accent={row.color}>
				<span class="name">{row.name}</span>
				<span class="value" class:unknown={row.value === undefined}>{row.text}</span>
			</div>
		{/each}

		{#if !rows.length}
			<div class="empty">{$editMode ? 'Temperaturen: noch keine ausgewählt' : ''}</div>
		{/if}
	</div>
</div>

<style>
	.container {
		background-color: var(--theme-button-background-color-off);
		border-radius: var(--theme-tile-radius, 0.65rem);
		border: var(--theme-tile-border, none);
		box-shadow: var(--theme-tile-shadow, none);
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
		padding: 0.7rem 0.8rem;
		gap: 0.5rem;
		overflow: hidden;
		transform: translateZ(0);
	}

	.header {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-weight: 500;
		color: var(--theme-button-name-color-off);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.items {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-height: 0;
		gap: 0.35rem;
	}

	/* one below the other: name left, value right */
	.item {
		flex: 1 1 0;
		min-height: 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.8rem;
		padding: 0 0.7rem;
		border-radius: 0.5rem;
		background: color-mix(in srgb, var(--accent) 10%, transparent);
		border-left: 0.2rem solid var(--accent);
	}

	/* side by side: name above, big value below */
	.horizontal .items {
		flex-direction: row;
		flex-wrap: wrap;
		align-content: stretch;
	}

	.horizontal .item {
		flex: 1 1 6rem;
		flex-direction: column;
		justify-content: center;
		gap: 0.15rem;
		padding: 0.5rem 0.6rem;
		border-left: none;
		border-top: 0.2rem solid var(--accent);
		text-align: center;
	}

	.name {
		color: var(--theme-button-name-color-off);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		min-width: 0;
		font-size: 0.9rem;
	}

	.value {
		color: var(--accent);
		font-weight: 600;
		font-size: 1.35rem;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.horizontal .value {
		font-size: 1.7rem;
	}

	.value.unknown {
		opacity: 0.5;
	}

	.empty {
		color: var(--theme-button-state-color-off);
		padding: 0.35rem 0.5rem;
	}
</style>
