<script lang="ts">
	import Button from '$lib/Main/Button.svelte';
	import ConditionalMedia from '$lib/Main/ConditionalMedia.svelte';
	import PictureElements from '$lib/Main/PictureElements.svelte';
	import Camera from '$lib/Main/Camera.svelte';
	import Configure from '$lib/Main/Configure.svelte';
	import Empty from '$lib/Main/Empty.svelte';
	import DaysSince from '$lib/Main/DaysSince.svelte';
	import Entities from '$lib/Main/Entities.svelte';
	import Temperatures from '$lib/Main/Temperatures.svelte';
	import SpotifyPlayer from '$lib/Main/SpotifyPlayer.svelte';

	import AlertFrame from '$lib/Tiles/AlertFrame.svelte';
	import Tile from '$lib/Tiles/Tile.svelte';
	import { isTile } from '$lib/Tiles/definitions';

	let { item, sectionName = undefined }: { item: any; sectionName?: string } = $props();
</script>

{#snippet content()}
	{#if item?.type === 'configure'}
		<Configure sel={item} />
	{:else if item?.type === 'button'}
		<Button sel={item} {sectionName} />
	{:else if item?.type === 'days_since'}
		<DaysSince sel={item} {sectionName} />
	{:else if item?.type === 'entities'}
		<Entities sel={item} {sectionName} />
	{:else if item?.type === 'temperatures'}
		<Temperatures sel={item} {sectionName} />
	{:else if item?.type === 'spotify_player'}
		<SpotifyPlayer sel={item} {sectionName} />
	{:else if item?.type === 'spotify_player_large'}
		<SpotifyPlayer sel={item} {sectionName} large />
	{:else if item?.type === 'conditional_media'}
		<ConditionalMedia sel={item} />
	{:else if item?.type === 'picture_elements'}
		<PictureElements sel={item} />
	{:else if item?.type === 'camera'}
		<Camera sel={item} responsive={false} muted={true} controls={false} />
	{:else if isTile(item?.type)}
		<Tile sel={item} />
	{:else if item?.type === 'empty'}
		<Empty sel={item} />
	{:else}
		<!-- if types are changed internally, don't break ui -->
		<Configure sel={{ id: item?.id }} />
	{/if}
{/snippet}

{#if item?.alert}
	<AlertFrame rule={item.alert}>
		{@render content()}
	</AlertFrame>
{:else}
	{@render content()}
{/if}
