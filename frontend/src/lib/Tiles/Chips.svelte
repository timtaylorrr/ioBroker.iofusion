<script lang="ts">
	/** Mushroom chips: one quiet line of information, unknown values are left out */
	import Icon from '@iconify/svelte';
	import { editMode, states } from '$lib/Stores';
	import { formatNumber, num, pickupText, presenceText } from './logic';

	let { sel }: { sel: any; preview?: boolean; card?: any } = $props();

	let entity = $derived((key: string) => $states?.[sel?.entities?.[key]]);
	let usable = (state: string | undefined) =>
		state !== undefined && !['unknown', 'unavailable', ''].includes(state);

	let chips = $derived.by(() => {
		const list: { key: string; icon: string; text: string }[] = [];
		const presence = presenceText(entity('presence')?.state);
		if (presence) list.push({ key: 'presence', icon: 'mdi:home-account', text: presence });
		const outdoor = num(entity('outdoor'));
		if (outdoor !== undefined) {
			list.push({ key: 'outdoor', icon: 'mdi:thermometer', text: formatNumber(outdoor, '°') });
		}
		const trash = entity('trash')?.state;
		if (usable(trash)) {
			const when = pickupText(num(entity('trash_days')));
			list.push({ key: 'trash', icon: 'mdi:trash-can-outline', text: `${trash} ${when}`.trim() });
		}
		const extra = entity('extra');
		if (extra && usable(extra.state)) {
			const unit = extra.attributes?.unit_of_measurement ?? '';
			list.push({
				key: 'extra',
				icon: sel?.icon || 'mdi:information-outline',
				text: `${extra.state} ${unit}`.trim()
			});
		}
		return list;
	});
</script>

<div class="chips" style:--accent={sel?.color || 'rgb(148, 163, 184)'}>
	{#each chips as chip (chip.key)}
		<span class="chip"><Icon icon={chip.icon} width="1.1rem" height="1.1rem" />{chip.text}</span>
	{/each}
	{#if !chips.length && $editMode}
		<span class="chip">Info-Zeile: keine Werte</span>
	{/if}
</div>

<style>
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		min-height: 2.4rem;
		align-items: center;
		color: var(--theme-button-name-color-off, #e6eaf2);
		font-variant-numeric: tabular-nums;
	}

	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		height: 2.2rem;
		padding: 0 0.85rem;
		border-radius: 1.1rem;
		background: var(--theme-button-background-color-off, rgba(255, 255, 255, 0.055));
		border: var(--theme-tile-border, 1px solid rgba(255, 255, 255, 0.07));
		font-size: 0.88rem;
		font-weight: 500;
		white-space: nowrap;
	}

	.chip :global(svg) {
		color: var(--accent);
	}
</style>
