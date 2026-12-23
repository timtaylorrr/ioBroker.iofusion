<script lang="ts">
	/** Mushroom style card: round icon, bold title, second line. Reusable for further tiles. */
	import Icon from '@iconify/svelte';
	import type { Snippet } from 'svelte';

	let {
		icon,
		title,
		subtitle,
		color = 'rgb(148, 163, 184)',
		muted = false,
		preview = false,
		children
	}: {
		icon: string;
		title: string;
		subtitle: string;
		color?: string;
		muted?: boolean;
		preview?: boolean;
		children: Snippet;
	} = $props();
</script>

<div class="card" class:preview style:--accent={color}>
	{#if !preview}
		<header style:--tile-color={muted ? 'rgb(148, 163, 184)' : color}>
			<span class="shape"><Icon {icon} width="1.35rem" height="1.35rem" /></span>
			<span class="text">
				<span class="title">{title}</span>
				{#if subtitle}<span class="subtitle">{subtitle}</span>{/if}
			</span>
		</header>
	{/if}
	<div class="body">
		{@render children()}
	</div>
</div>

<style>
	.card {
		container-type: inline-size;
		box-sizing: border-box;
		width: 100%;
		padding: 0.9rem;
		border-radius: 1rem;
		background: var(--theme-button-background-color-off, rgba(255, 255, 255, 0.055));
		border: var(--theme-tile-border, 1px solid rgba(255, 255, 255, 0.07));
		color: var(--theme-button-name-color-off, #e6eaf2);
		font-variant-numeric: tabular-nums;
		text-align: left;
	}

	.preview {
		padding: 0.4rem;
		background: none;
		border: none;
	}

	header {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 0.9rem;
	}

	.shape {
		flex: none;
		display: grid;
		place-items: center;
		width: 2.6rem;
		height: 2.6rem;
		border-radius: 50%;
		color: var(--tile-color);
		background: color-mix(in srgb, var(--tile-color) 18%, transparent);
	}

	.text {
		display: grid;
		min-width: 0;
	}

	.title {
		font-weight: 600;
		font-size: 0.98rem;
	}

	.subtitle {
		font-size: 0.85rem;
		color: var(--theme-button-state-color-off, rgba(230, 234, 242, 0.62));
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
</style>
