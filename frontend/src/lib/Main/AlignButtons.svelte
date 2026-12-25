<script lang="ts">
	import Icon from '@iconify/svelte';
	import { refreshDashboard } from '$lib/Stores';

	let { section }: { section: any } = $props();

	const options = [
		['start', 'mdi:format-align-left', 'Links'],
		['center', 'mdi:format-align-center', 'Mitte'],
		['end', 'mdi:format-align-right', 'Rechts'],
		['between', 'mdi:format-align-justify', 'Verteilt']
	] as const;

	let current = $derived(section?.align ?? 'start');

	function set(value: string) {
		if (value === 'start') delete section.align;
		else section.align = value;
		refreshDashboard();
	}
</script>

<div class="align" role="group" aria-label="Ausrichtung">
	{#each options as [value, icon, label] (value)}
		<button
			type="button"
			class:selected={current === value}
			title={label}
			aria-label={label}
			aria-pressed={current === value}
			onclick={() => set(value)}
		>
			<Icon {icon} height="1.1rem" width="1.1rem" />
		</button>
	{/each}
</div>

<style>
	.align {
		display: inline-flex;
		gap: 0.15rem;
		margin-right: 0.4rem;
	}

	button {
		display: grid;
		place-items: center;
		width: 1.9rem;
		height: 1.9rem;
		padding: 0;
		border: none;
		border-radius: 0.45rem;
		color: rgba(255, 255, 255, 0.7);
		background: rgba(255, 255, 255, 0.06);
		cursor: pointer;
	}

	button.selected {
		color: black;
		background: #ffc107;
	}
</style>
