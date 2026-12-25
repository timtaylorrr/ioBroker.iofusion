<script lang="ts">
	import { lang, ripple, record, updateDashboard } from '$lib/Stores';
	import Heading from '$lib/Sidebar/Heading.svelte';
	import ConfigButtons from '$lib/Modal/ConfigButtons.svelte';
	import Modal from '$lib/Modal/Index.svelte';
	import type { SidebarItem } from '$lib/Types';
	import Ripple from '$lib/Actions/ripple';
	import { updateObj } from '$lib/Utils';
	import InputClear from '$lib/Components/InputClear.svelte';
	import { onDestroy } from 'svelte';

	let { isOpen, sel = $bindable() }: { isOpen: boolean; sel: SidebarItem } = $props();

	let text = $state((sel as any)?.text);

	const sizes = [
		['small', 'Klein'],
		['normal', 'Normal'],
		['large', 'Groß']
	] as const;
	const aligns = [
		['left', 'Links'],
		['center', 'Mitte'],
		['right', 'Rechts']
	] as const;
	const colors = [
		['', 'Standard'],
		['#ffc107', 'Gelb'],
		['#4ba6ed', 'Blau'],
		['#6fcf97', 'Grün'],
		['#ff7a7a', 'Rot']
	] as const;

	function set(key: string, event?: any) {
		sel = updateDashboard(sel, (live) => updateObj(live, key, event));
	}

	onDestroy(() => $record());
</script>

{#if isOpen}
	<Modal>
		{#snippet title()}<h1>Überschrift</h1>{/snippet}

		<h2>{$lang('preview')}</h2>
		<div class="preview">
			<Heading
				text={(sel as any)?.text}
				size={(sel as any)?.size}
				align={(sel as any)?.align}
				color={(sel as any)?.color}
			/>
		</div>

		<h2>Text</h2>
		<InputClear
			condition={text}
			onclear={() => {
				text = undefined;
				set('text');
			}}
		>
			{#snippet children(padding)}
				<input
					class="input"
					type="text"
					placeholder="Überschrift"
					bind:value={text}
					oninput={(event) => set('text', event.currentTarget.value || undefined)}
					autocomplete="off"
					spellcheck="false"
					style:padding
				/>
			{/snippet}
		</InputClear>

		<h2>Größe</h2>
		<div class="button-container">
			{#each sizes as [value, label] (value)}
				<button
					class:selected={((sel as any)?.size ?? 'normal') === value}
					onclick={() => set('size', value === 'normal' ? undefined : value)}
					use:Ripple={$ripple}
				>
					{label}
				</button>
			{/each}
		</div>

		<h2>Ausrichtung</h2>
		<div class="button-container">
			{#each aligns as [value, label] (value)}
				<button
					class:selected={((sel as any)?.align ?? 'left') === value}
					onclick={() => set('align', value === 'left' ? undefined : value)}
					use:Ripple={$ripple}
				>
					{label}
				</button>
			{/each}
		</div>

		<h2>Farbe</h2>
		<div class="button-container">
			{#each colors as [value, label] (value)}
				<button
					class:selected={((sel as any)?.color ?? '') === value}
					onclick={() => set('color', value || undefined)}
					use:Ripple={$ripple}
				>
					{label}
				</button>
			{/each}
		</div>

		<h2>{$lang('mobile')}</h2>
		<div class="button-container">
			<button
				class:selected={sel?.hide_mobile !== true}
				onclick={() => set('hide_mobile')}
				use:Ripple={$ripple}
			>
				{$lang('visible')}
			</button>
			<button
				class:selected={sel?.hide_mobile === true}
				onclick={() => set('hide_mobile', true)}
				use:Ripple={$ripple}
			>
				{$lang('hidden')}
			</button>
		</div>

		<ConfigButtons {sel} />
	</Modal>
{/if}

<style>
	.preview {
		margin-bottom: 1rem;
		padding: 0.6rem 0.8rem;
		border-radius: 0.6rem;
		background: rgba(0, 0, 0, 0.2);
	}
</style>
