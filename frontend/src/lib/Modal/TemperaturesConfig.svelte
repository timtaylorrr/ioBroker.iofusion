<script lang="ts">
	import { states, lang, motion, ripple } from '$lib/Stores';
	import Select from '$lib/Components/Select.svelte';
	import ConfigModal from '$lib/Modal/ConfigModal.svelte';
	import InputClear from '$lib/Components/InputClear.svelte';
	import Temperatures from '$lib/Main/Temperatures.svelte';
	import Ripple from '$lib/Actions/ripple';
	import { slide } from 'svelte/transition';

	let {
		isOpen,
		sel = $bindable(),
		demo = undefined
	}: {
		isOpen: boolean;
		sel: any;
		demo?: string;
	} = $props();

	let name = $state(sel?.name);

	type Temp = { entity_id: string; name?: string };
	let temps = $derived<Temp[]>(sel?.temps ?? []);

	// temperature sensors first, everything else after them
	let options = $derived(
		Object.keys($states)
			.filter((id) => id.startsWith('sensor.'))
			.sort((a, b) => {
				const rank = (id: string) => ($states[id]?.attributes?.device_class === 'temperature' ? 0 : 1);
				return rank(a) - rank(b) || a.localeCompare(b);
			})
			.map((id) => ({ id, label: id }))
	);

	let canAdd = $derived(temps.every((item) => item.entity_id));

	function filterOptions(active: string) {
		return options.filter(
			(option) => !temps.some((item) => item.entity_id === option.id) || option.id === active
		);
	}
</script>

<ConfigModal {isOpen} bind:sel {demo} title="Temperaturen">
	{#snippet children(set)}
		<h2>{$lang('preview')}</h2>

		<div class="preview">
			<Temperatures {sel} />
		</div>

		<h2>Anordnung</h2>
		<div class="button-container">
			<button
				class:selected={sel?.layout !== 'row'}
				onclick={() => set('layout', 'column')}
				use:Ripple={$ripple}
			>
				Untereinander
			</button>
			<button
				class:selected={sel?.layout === 'row'}
				onclick={() => set('layout', 'row')}
				use:Ripple={$ripple}
			>
				Nebeneinander
			</button>
		</div>

		<h2>Überschrift (optional)</h2>
		<InputClear
			condition={name}
			onclear={() => {
				name = undefined;
				set('name');
			}}
		>
			{#snippet children(padding)}
				<input
					name={$lang('name')}
					class="input"
					type="text"
					placeholder="z. B. Temperaturen"
					autocomplete="off"
					spellcheck="false"
					bind:value={name}
					oninput={(event) => set('name', event)}
					style:padding
				/>
			{/snippet}
		</InputClear>

		<h2>Temperaturen</h2>

		{#each temps as item, index (index)}
			<div class="entry" transition:slide={{ duration: $motion }}>
				<Select
					computeIcons={true}
					placeholder="Sensor wählen"
					options={filterOptions(item.entity_id)}
					value={item.entity_id || ''}
					clearable={true}
					onchange={(event) => {
						const next = event
							? temps.map((t, i) => (i === index ? { ...t, entity_id: event } : t))
							: temps.filter((_, i) => i !== index);
						set('temps', next);
					}}
				/>
				<input
					class="input"
					type="text"
					placeholder="Eigener Name, z. B. Wohnzimmer"
					autocomplete="off"
					spellcheck="false"
					value={item.name ?? ''}
					oninput={(event) => {
						const text = (event.currentTarget as HTMLInputElement).value;
						set(
							'temps',
							temps.map((t, i) => (i === index ? { ...t, name: text } : t))
						);
					}}
				/>
			</div>
		{/each}

		<button
			class="options action"
			onclick={() => set('temps', [...temps, { entity_id: '', name: '' }])}
			disabled={!canAdd}
			style:opacity={!canAdd ? '0.4' : '1'}
			style:cursor={!canAdd ? 'unset' : 'pointer'}
		>
			{$lang('add')}
		</button>
	{/snippet}
</ConfigModal>

<style>
	.preview {
		width: calc(14.5rem * 2 + 0.4rem);
		height: calc(4 * 4rem);
	}

	.entry {
		display: grid;
		gap: 0.4rem;
		margin-bottom: 0.9rem;
		padding-bottom: 0.9rem;
		border-bottom: 1px solid rgba(255, 255, 255, 0.1);
	}
</style>
