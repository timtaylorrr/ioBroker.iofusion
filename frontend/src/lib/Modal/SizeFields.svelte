<script lang="ts">
	let { sel, set }: { sel: any; set: (key: string, value?: any) => void } = $props();

	function number(event: Event) {
		const raw = (event.currentTarget as HTMLInputElement).value;
		const n = Math.round(Number(raw));
		return raw !== '' && n >= 1 ? Math.min(12, n) : undefined;
	}
</script>

<h2>Freie Größe</h2>
<p class="hint">Spalten und Zeilen. Im Bearbeiten-Modus lässt sich die Größe auch an der Ecke ziehen.</p>
<div class="size-fields">
	<label>
		<span>Breite (Spalten)</span>
		<input
			type="number"
			min="1"
			max="12"
			step="1"
			placeholder="Standard"
			value={sel?.tile_cols ?? ''}
			onchange={(event) => set('tile_cols', number(event))}
		/>
	</label>
	<label>
		<span>Höhe (Zeilen)</span>
		<input
			type="number"
			min="1"
			max="12"
			step="1"
			placeholder="Standard"
			value={sel?.tile_rows ?? ''}
			onchange={(event) => set('tile_rows', number(event))}
		/>
	</label>
	{#if sel?.tile_cols || sel?.tile_rows}
		<button
			type="button"
			onclick={() => {
				set('tile_cols');
				set('tile_rows');
			}}
		>
			Zurücksetzen
		</button>
	{/if}
</div>

<style>
	.hint {
		margin: 0 0 0.5rem;
		font-size: 0.8rem;
		opacity: 0.65;
	}

	.size-fields {
		display: flex;
		gap: 0.8rem;
		align-items: flex-end;
		flex-wrap: wrap;
	}

	label {
		display: grid;
		gap: 0.25rem;
		font-size: 0.85rem;
	}

	input {
		width: 8.5rem;
		padding: 0.6rem 0.7rem;
		border-radius: 0.5rem;
		border: 1px solid rgba(255, 255, 255, 0.15);
		background: rgba(0, 0, 0, 0.25);
		color: inherit;
		font: inherit;
	}

	button {
		padding: 0.6rem 0.9rem;
		border: none;
		border-radius: 0.5rem;
		background: rgba(255, 255, 255, 0.08);
		color: inherit;
		font: inherit;
		cursor: pointer;
	}
</style>
