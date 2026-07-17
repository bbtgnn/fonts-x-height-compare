<script lang="ts">
	import { filterFamilies } from '$lib/fonts/catalog';
	import type { FontEntry } from '$lib/fonts/types';
	import { Button } from '$lib/shadcn/components/ui/button/index.js';
	import * as Command from '$lib/shadcn/components/ui/command/index.js';
	import * as Popover from '$lib/shadcn/components/ui/popover/index.js';
	import CaretUpDownIcon from 'phosphor-svelte/lib/CaretUpDown';

	let {
		entries,
		value,
		onSelect
	}: {
		entries: FontEntry[];
		value: string;
		onSelect: (entry: FontEntry) => void;
	} = $props();

	let open = $state(false);
	let search = $state('');

	const filtered = $derived(filterFamilies(entries, search));

	function select(entry: FontEntry) {
		onSelect(entry);
		open = false;
		search = '';
	}
</script>

<Popover.Root bind:open>
	<Popover.Trigger>
		{#snippet child({ props })}
			<Button variant="outline" class="w-full justify-between font-normal" {...props}>
				{value || 'Select font…'}
				<CaretUpDownIcon class="size-4 opacity-50" />
			</Button>
		{/snippet}
	</Popover.Trigger>
	<Popover.Content class="w-[var(--bits-popover-anchor-width)] p-0" align="start">
		<Command.Root shouldFilter={false}>
			<Command.Input bind:value={search} placeholder="Search fonts…" />
			<Command.List>
				<Command.Empty>No font found.</Command.Empty>
				<Command.Group>
					{#each filtered as entry (entry.id)}
						<Command.Item value={entry.family} onSelect={() => select(entry)}>
							{entry.family}
						</Command.Item>
					{/each}
				</Command.Group>
			</Command.List>
		</Command.Root>
	</Popover.Content>
</Popover.Root>
