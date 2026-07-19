<script lang="ts">
	import {
		PAGE_SIZE,
		countMatchingFamilies,
		filterFamilies
	} from '$lib/fonts/catalog';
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
	let limit = $state(PAGE_SIZE);

	const filtered = $derived(filterFamilies(entries, search, limit));
	const matchCount = $derived(countMatchingFamilies(entries, search));
	const hasMore = $derived(filtered.length < matchCount);

	function resetPaging() {
		search = '';
		limit = PAGE_SIZE;
	}

	function setOpen(next: boolean) {
		open = next;
		if (!next) resetPaging();
	}

	function setSearch(next: string) {
		search = next;
		limit = PAGE_SIZE;
	}

	function select(entry: FontEntry) {
		onSelect(entry);
		setOpen(false);
	}

	function onListScroll(event: Event) {
		if (!hasMore) return;
		const el = event.currentTarget as HTMLElement;
		if (el.scrollHeight - el.scrollTop - el.clientHeight > 40) return;
		limit = Math.min(limit + PAGE_SIZE, matchCount);
	}
</script>

<Popover.Root bind:open={() => open, setOpen}>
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
			<Command.Input bind:value={() => search, setSearch} placeholder="Search fonts…" />
			<Command.List onscroll={onListScroll}>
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
