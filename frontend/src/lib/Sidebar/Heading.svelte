<script lang="ts">
	let {
		text = undefined,
		size = undefined,
		align = undefined,
		color = undefined
	}: {
		text?: string | undefined;
		size?: string | undefined;
		align?: string | undefined;
		color?: string | undefined;
	} = $props();
</script>

<div
	class="heading {size ?? 'normal'}"
	style:text-align={align === 'center' || align === 'right' ? align : 'left'}
	style:color={color || undefined}
>
	{text || 'Überschrift'}
</div>

<style>
	.heading {
		width: 100%;
		box-sizing: border-box;
		padding: 0.2rem 0;
		line-height: 1.2;
		overflow-wrap: anywhere;
	}

	.small {
		font-size: 0.78rem;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		opacity: 0.7;
	}

	.normal {
		font-size: 1.15rem;
		font-weight: 600;
	}

	.large {
		font-size: 1.7rem;
		font-weight: 700;
	}
</style>
