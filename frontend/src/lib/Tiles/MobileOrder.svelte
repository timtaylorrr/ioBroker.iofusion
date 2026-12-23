<script lang="ts">
	let { sel, set }: { sel: any; set: (key: string, value?: any) => void } = $props();
</script>

<h2>Position am Handy</h2>

<input
	class="input"
	type="number"
	inputmode="numeric"
	min="1"
	max="99"
	placeholder="wie am PC"
	value={sel?.mobile_order ?? ''}
	oninput={(event) => {
		const position = Math.round(Number(event.currentTarget.value));
		set('mobile_order', position > 0 ? position : undefined);
	}}
/>
<p>1 steht ganz oben im Abschnitt. Am PC ändert sich nichts.</p>

<style>
	p {
		margin: 0.4rem 0 0;
		font-size: 0.8rem;
		opacity: 0.65;
	}
</style>
