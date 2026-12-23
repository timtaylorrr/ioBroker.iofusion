<script lang="ts">
	/** outline and short text around any tile while its condition is met */
	import type { Snippet } from 'svelte';
	import { states, timer } from '$lib/Stores';
	import { alertActive } from './logic';

	let { rule, children }: { rule: any; children: Snippet } = $props();

	let active = $derived(alertActive(rule, $states?.[rule?.entity], $timer.getTime()));
	let color = $derived(rule?.color || 'rgb(236, 130, 100)');
</script>

<div class="frame" class:active style:--alert={color}>
	{@render children()}
	{#if active && rule?.text}
		<span class="hint">{rule.text}</span>
	{/if}
</div>

<style>
	.frame {
		position: relative;
		height: 100%;
		border-radius: 1rem;
	}

	.active {
		box-shadow: 0 0 0 2px var(--alert);
	}

	.hint {
		position: absolute;
		top: -0.4rem;
		right: 0.6rem;
		max-width: 80%;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		padding: 0.05rem 0.5rem;
		border-radius: 1rem;
		background: var(--alert);
		color: #0b1020;
		font-size: 0.72rem;
		font-weight: 600;
		pointer-events: none;
		z-index: 5;
	}
</style>
