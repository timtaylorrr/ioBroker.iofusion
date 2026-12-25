<script lang="ts">
	import SizeFields from '$lib/Modal/SizeFields.svelte';
	import { entityList, ripple, states, updateDashboard } from '$lib/Stores';
	import { closeModal } from '$lib/Modals';
	import Select from '$lib/Components/Select.svelte';
	import ConfigModal from '$lib/Modal/ConfigModal.svelte';
	import InputClear from '$lib/Components/InputClear.svelte';
	import Ripple from '$lib/Actions/ripple';
	import Icon from '@iconify/svelte';
	import Tile from '$lib/Tiles/Tile.svelte';
	import MobileOrder from '$lib/Tiles/MobileOrder.svelte';
	import AlertConfig from '$lib/Tiles/AlertConfig.svelte';
	import { TILES, TILE_SIZES, COLORS, ICONS, defaultEntities } from '$lib/Tiles/definitions';

	let { isOpen, sel = $bindable() }: { isOpen: boolean; sel: any } = $props();

	let definition = $derived(TILES[sel?.type]);
	let options = $derived($entityList(''));
	let advanced = $state(sel?.type === 'values' || sel?.type === 'chips');
	let hint = $state(!!sel?.alert);
	let phone = $state(!!sel?.mobile_order);
	// bumped after "reset" and "cancel" so that the pickers show the restored values
	let version = $state(0);

	// state when the dialog was opened, for "Abbrechen"
	const original = $state.snapshot(sel);

	function replace(next: Record<string, any>) {
		sel = updateDashboard(sel, (live) => {
			for (const key of Object.keys(live)) delete live[key];
			Object.assign(live, structuredClone(next));
		});
		version += 1;
	}

	const reset = () =>
		replace({ id: sel.id, type: sel.type, entities: defaultEntities(sel.type, $states) });

	function cancel() {
		replace(original);
		closeModal();
	}
</script>

<ConfigModal {isOpen} bind:sel title={definition?.label}>
	{#snippet children(set)}
		<h2>Vorschau</h2>

		<div class="preview">
			<Tile {sel} />
		</div>

		<h2>Name</h2>

		<InputClear condition={sel?.name} onclear={() => set('name')}>
			{#snippet children(padding)}
				<input
					class="input"
					type="text"
					placeholder={definition?.label}
					value={sel?.name ?? ''}
					oninput={(event) => set('name', event.currentTarget.value || undefined)}
					autocomplete="off"
					spellcheck="false"
					style:padding
				/>
			{/snippet}
		</InputClear>

		<h2>Größe</h2>

		<div class="button-container">
			{#each TILE_SIZES as [value, label] (value)}
				<button
					class:selected={(sel?.tile_size ?? '') === value}
					onclick={() => set('tile_size', value || undefined)}
					use:Ripple={$ripple}
				>
					{label}
				</button>
			{/each}
		</div>

		<SizeFields {sel} {set} />

		<h2>Farbe</h2>

		<div class="swatches">
			<button class="auto" class:selected={!sel?.color} onclick={() => set('color')}>Auto</button>
			{#each COLORS as [value, label] (value)}
				<button
					class:selected={sel?.color === value}
					style:background-color={value}
					aria-label={label}
					title={label}
					onclick={() => set('color', value)}
				></button>
			{/each}
		</div>

		<h2>Symbol</h2>

		<div class="swatches">
			<button class="auto" class:selected={!sel?.icon} onclick={() => set('icon')}>Auto</button>
			{#each ICONS as name (name)}
				<button
					class:selected={sel?.icon === name}
					aria-label={name.slice(4)}
					onclick={() => set('icon', name)}
				>
					<Icon icon={name} width="1.3rem" height="1.3rem" />
				</button>
			{/each}
		</div>

		<button class="fold" onclick={() => (advanced = !advanced)} aria-expanded={advanced}>
			{advanced ? '▾' : '▸'} Datenpunkte
		</button>

		{#if advanced}
			{#key version}
				{#each definition?.fields ?? [] as field (field.key)}
					<h2>{field.label}</h2>

					<Select
						computeIcons={true}
						clearable={true}
						{options}
						placeholder="Datenpunkt wählen"
						value={$states?.[sel?.entities?.[field.key]]?.entity_id}
						onchange={(entity_id) => {
							const entities = { ...sel?.entities, [field.key]: entity_id };
							if (!entity_id) delete entities[field.key];
							set('entities', entities);
						}}
					/>

					{#if sel?.type === 'values'}
						<input
							class="input label-input"
							type="text"
							placeholder="Beschriftung für {field.label}"
							value={sel?.labels?.[field.key] ?? ''}
							oninput={(event) =>
								set('labels', { ...sel?.labels, [field.key]: event.currentTarget.value })}
						/>
					{/if}
				{/each}
			{/key}
		{/if}

		<button class="fold" onclick={() => (hint = !hint)} aria-expanded={hint}>
			{hint ? '▾' : '▸'} Hinweis bei Zustand
		</button>

		{#if hint}
			{#key version}
				<AlertConfig {sel} {set} />
			{/key}
		{/if}

		<button class="fold" onclick={() => (phone = !phone)} aria-expanded={phone}>
			{phone ? '▾' : '▸'} Ansicht am Handy
		</button>

		{#if phone}
			{#key version}
				<MobileOrder {sel} {set} />
				{#if sel?.type === 'values' || sel?.type === 'heat_pump'}
					<p>Größe „Klein“: am Handy zwei Kacheln nebeneinander.</p>
				{/if}
			{/key}
		{/if}

		<div class="button-container secondary">
			<button onclick={reset} use:Ripple={$ripple}>Zurücksetzen</button>
			<button onclick={cancel} use:Ripple={$ripple}>Abbrechen</button>
		</div>
	{/snippet}
</ConfigModal>

<style>
	.preview {
		max-width: 29.4rem;
		/* the preview is for looking only */
		pointer-events: none;
	}

	.fold {
		margin-top: 1.6rem;
		padding: 0.6rem 0;
		background: none;
		border: none;
		color: inherit;
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}

	.swatches {
		display: flex;
		padding: 0.25rem;
		flex-wrap: wrap;
		gap: 0.6rem;
	}

	.swatches button {
		display: grid;
		place-items: center;
		min-width: 2.75rem;
		height: 2.75rem;
		border-radius: 1.4rem;
		border: 1px solid rgba(255, 255, 255, 0.15);
		background: rgba(255, 255, 255, 0.05);
		color: inherit;
		font: inherit;
		font-size: 0.8rem;
		cursor: pointer;
	}

	.swatches button.selected {
		outline: 2px solid #fff;
		outline-offset: 2px;
	}

	.label-input {
		margin-top: 0.4rem;
	}

	.secondary {
		margin-top: 1.6rem;
	}

	.secondary button {
		white-space: normal;
	}
</style>
