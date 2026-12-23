<script lang="ts">
	import { callService } from 'home-assistant-js-websocket';
	import { connection, editMode, states } from '$lib/Stores';
	import { TILES } from './definitions';
	import { validTime } from './logic';

	let { sel, preview = false, card: Card }: { sel: any; preview?: boolean; card: any } = $props();

	let error = $state('');

	let days = $derived(
		TILES.schedule.fields.map((field) => {
			const entity_id: string | undefined = sel?.entities?.[field.key];
			const value = entity_id ? $states?.[entity_id]?.state : undefined;
			return {
				...field,
				entity_id,
				value: value ? (validTime(value, '00:00', '23:59') ?? '') : ''
			};
		})
	);
	let shown = $derived(preview ? days.slice(0, 3) : days);

	// the control script accepts 03:00 - 15:00 (adjustable per tile in YAML)
	let min = $derived(sel?.min ?? '03:00');
	let max = $derived(sel?.max ?? '15:00');

	async function save(input: HTMLInputElement, day: (typeof days)[number]) {
		if ($editMode || preview || !day.entity_id || !$connection) return;
		const time = validTime(input.value, min, max);
		if (!time) {
			error = `${day.label}: nur ${min} bis ${max} Uhr`;
			input.value = day.value;
			return;
		}
		if (time === day.value) return;
		error = '';
		try {
			await callService($connection, 'input_text', 'set_value', {
				entity_id: day.entity_id,
				value: time
			});
		} catch {
			error = `${day.label}: nicht gespeichert`;
			input.value = day.value;
		}
	}
</script>

<Card
	icon={sel?.icon || 'mdi:calendar-clock'}
	title={sel?.name || 'Warmwasser-Zeitplan'}
	subtitle={error || 'Warm bis spätestens'}
	color={error ? 'rgb(236, 156, 100)' : sel?.color || 'rgb(110, 160, 240)'}
	{preview}
>
	<div class="days">
		{#each shown as day (day.key)}
			<label>
				<span>{day.label}</span>
				<input
					type="time"
					value={day.value}
					{min}
					{max}
					disabled={!day.entity_id || preview}
					onclick={(event) => {
						if (!$editMode) event.stopPropagation();
					}}
					onblur={(event) => save(event.currentTarget, day)}
					onkeydown={(event) => {
						if (event.key === 'Enter') event.currentTarget.blur();
					}}
				/>
			</label>
		{/each}
	</div>
</Card>

<style>
	.days {
		display: grid;
		gap: 0.15rem;
	}

	label {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		min-height: 2.75rem;
		border-top: 1px solid rgba(255, 255, 255, 0.06);
		font-size: 0.95rem;
	}

	input {
		font: inherit;
		font-weight: 600;
		color: inherit;
		color-scheme: dark;
		background: rgba(255, 255, 255, 0.06);
		border: none;
		border-radius: 0.7rem;
		padding: 0.35rem 0.6rem;
		width: 8.6rem;
		text-align: center;
	}
</style>
