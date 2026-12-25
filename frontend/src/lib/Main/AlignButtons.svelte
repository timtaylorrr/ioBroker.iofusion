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

	let open = $state(false);
	let root: HTMLDivElement | undefined = $state();

	let current = $derived(section?.align ?? 'start');
	let currentIcon = $derived(options.find((o) => o[0] === current)?.[1] ?? options[0][1]);

	function set(value: string) {
		if (value === 'start') delete section.align;
		else section.align = value;
		open = false;
		refreshDashboard();
	}

	function outside(event: Event) {
		if (open && root && !root.contains(event.target as Node)) open = false;
	}

	function key(event: KeyboardEvent) {
		if (event.key === 'Escape' && open) {
			open = false;
			event.stopPropagation();
		}
	}
</script>

<svelte:window onpointerdown={outside} onkeydown={key} />

<div class="align" bind:this={root}>
	<button
		type="button"
		class="trigger"
		title="Anordnung der Kacheln"
		aria-label="Anordnung der Kacheln"
		aria-haspopup="true"
		aria-expanded={open}
		onclick={() => (open = !open)}
	>
		<Icon icon={currentIcon} height="1.2rem" width="1.2rem" />
	</button>

	{#if open}
		<div class="panel" role="group" aria-label="Anordnung">
			{#each options as [value, icon, label] (value)}
				<button
					type="button"
					class:selected={current === value}
					aria-pressed={current === value}
					onclick={() => set(value)}
				>
					<Icon {icon} height="1.2rem" width="1.2rem" />
					<span>{label}</span>
				</button>
			{/each}
		</div>
	{/if}
</div>

<style>
	.align {
		position: relative;
		display: inline-flex;
		margin-right: 0.4rem;
	}

	button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		border: none;
		border-radius: 0.45rem;
		color: rgba(255, 255, 255, 0.85);
		background: rgba(255, 255, 255, 0.08);
		font: inherit;
		font-size: 0.9rem;
		cursor: pointer;
	}

	.trigger {
		width: 2.2rem;
		height: 2.2rem;
		padding: 0;
	}

	.panel {
		position: absolute;
		top: calc(100% + 0.3rem);
		right: 0;
		z-index: 2;
		display: grid;
		gap: 0.2rem;
		padding: 0.35rem;
		border-radius: 0.6rem;
		background: #1b1f2a;
		border: 1px solid rgba(255, 255, 255, 0.14);
		box-shadow: 0 0.5rem 1.2rem rgba(0, 0, 0, 0.45);
	}

	.panel button {
		justify-content: flex-start;
		min-width: 8.5rem;
		height: 2.6rem;
		padding: 0 0.8rem;
	}

	.panel button.selected {
		color: black;
		background: #ffc107;
	}
</style>
