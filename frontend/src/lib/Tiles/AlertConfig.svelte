<script lang="ts">
	/** dialog part "Hinweis bei Zustand", used by the tile and the button dialog */
	import { entityList, ripple, states } from '$lib/Stores';
	import Select from '$lib/Components/Select.svelte';
	import Ripple from '$lib/Actions/ripple';
	import { COLORS } from './definitions';
	import type { AlertRule } from './logic';

	let { sel, set }: { sel: any; set: (key: string, value?: any) => void } = $props();

	const OPS = [
		['above', 'Größer als'],
		['below', 'Kleiner als'],
		['equals', 'Ist gleich'],
		['stale', 'Keine Daten']
	] as const;

	let rule: AlertRule = $derived(sel?.alert ?? {});

	function change(patch: AlertRule) {
		set('alert', { ...sel?.alert, ...patch });
	}
</script>

<h2>Wenn dieser Wert …</h2>

<Select
	computeIcons={true}
	clearable={true}
	options={$entityList('')}
	placeholder="Datenpunkt wählen"
	value={$states?.[rule.entity ?? '']?.entity_id}
	onchange={(entity) => (entity ? change({ entity, op: rule.op ?? 'above' }) : set('alert'))}
/>

{#if rule.entity}
	<div class="button-container alert-ops">
		{#each OPS as [op, label] (op)}
			<button class:selected={rule.op === op} onclick={() => change({ op })} use:Ripple={$ripple}>
				{label}
			</button>
		{/each}
	</div>

	<h2>{rule.op === 'stale' ? 'Seit wie vielen Minuten' : 'Vergleichswert'}</h2>
	<input
		class="input"
		type="text"
		inputmode={rule.op === 'equals' ? 'text' : 'decimal'}
		placeholder={rule.op === 'stale' ? '15' : ''}
		value={rule.value ?? ''}
		oninput={(event) => change({ value: event.currentTarget.value })}
	/>

	<h2>Hinweistext (optional)</h2>
	<input
		class="input"
		type="text"
		placeholder="z. B. Filter wechseln"
		value={rule.text ?? ''}
		oninput={(event) => change({ text: event.currentTarget.value })}
	/>

	<h2>Farbe des Hinweises</h2>
	<div class="dots">
		{#each COLORS as [value, label] (value)}
			<button
				class:selected={(rule.color ?? 'rgb(236, 130, 100)') === value}
				style:background-color={value}
				aria-label={label}
				onclick={() => change({ color: value })}
			></button>
		{/each}
	</div>
{/if}

<style>
	.alert-ops {
		margin-top: 0.6rem;
	}

	.alert-ops button {
		white-space: normal;
	}

	.dots {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
	}

	.dots button {
		width: 2.75rem;
		height: 2.75rem;
		border-radius: 50%;
		border: none;
		cursor: pointer;
	}

	.dots button.selected {
		outline: 2px solid #fff;
		outline-offset: 2px;
	}
</style>
