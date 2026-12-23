<script lang="ts">
	import { editMode } from '$lib/Stores';
	import { openModal } from '$lib/Modals';
	import TileCard from '$lib/Tiles/TileCard.svelte';
	import Ventilation from '$lib/Tiles/Ventilation.svelte';
	import EnergyFlow from '$lib/Tiles/EnergyFlow.svelte';
	import HeatPump from '$lib/Tiles/HeatPump.svelte';
	import Schedule from '$lib/Tiles/Schedule.svelte';
	import Values from '$lib/Tiles/Values.svelte';
	import Chips from '$lib/Tiles/Chips.svelte';

	let { sel, preview = false }: { sel: any; preview?: boolean } = $props();

	const bodies: Record<string, any> = {
		ventilation: Ventilation,
		energy_flow: EnergyFlow,
		heat_pump: HeatPump,
		schedule: Schedule,
		values: Values,
		chips: Chips
	};

	let Body = $derived(bodies[sel?.type]);

	function configure() {
		if ($editMode && !preview) {
			openModal(() => import('$lib/Modal/TileConfig.svelte'), { sel });
		}
	}
</script>

{#if Body}
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="tile" class:edit={$editMode && !preview} onclick={configure}>
		<Body {sel} {preview} card={TileCard} />
	</div>
{/if}

<style>
	.tile {
		width: 100%;
	}

	.edit {
		cursor: pointer;
	}

	.edit :global(input) {
		pointer-events: none;
	}
</style>
