<script lang="ts">
	import { onMount } from 'svelte';
	import ComparisonToolbar from '$lib/components/ComparisonToolbar.svelte';
	import FontFamilyCombobox from '$lib/components/FontFamilyCombobox.svelte';
	import InlineCompare from '$lib/components/InlineCompare.svelte';
	import SizeLadder from '$lib/components/SizeLadder.svelte';
	import { createComparison } from '$lib/fonts/comparison.svelte';
	import catalogJson from '$lib/fonts/google-fonts-families.json';
	import type { FontEntry } from '$lib/fonts/types';
	import { Badge } from '$lib/shadcn/components/ui/badge/index.js';
	import { Button } from '$lib/shadcn/components/ui/button/index.js';

	const catalog = catalogJson as FontEntry[];
	const comparison = createComparison(
		typeof window !== 'undefined' ? window.location.search : ''
	);

	const baseColumn = $derived(
		comparison.columns.find((c) => c.id === comparison.baseId) ?? comparison.columns[0]
	);

	onMount(() => {
		void comparison.ensureAllMetrics();
	});

	let urlTimer: ReturnType<typeof setTimeout> | undefined;
	$effect(() => {
		const search = comparison.toSearch();
		comparison.columns;
		comparison.baseId;
		comparison.previewText;
		clearTimeout(urlTimer);
		urlTimer = setTimeout(() => {
			if (typeof history !== 'undefined') history.replaceState(null, '', search);
		}, 150);

		return () => clearTimeout(urlTimer);
	});

	$effect(() => {
		for (const col of comparison.columns) {
			void comparison.ensureColumnMetrics(col);
		}
	});
</script>

<main class="mx-auto flex max-w-6xl flex-col gap-6 p-6">
	<header>
		<h1 class="text-lg font-medium">Fonts x-height compare</h1>
		<p class="text-muted-foreground text-xs">
			Match visual x-height across Google Fonts by adjusting computed font sizes.
		</p>
	</header>

	<ComparisonToolbar
		previewText={comparison.previewText}
		onPreviewTextChange={(text) => {
			comparison.previewText = text;
		}}
		canAdd={comparison.canAdd}
		onAdd={() => comparison.addColumn()}
		baseFamily={baseColumn?.family ?? ''}
	/>

	<div
		class="grid gap-3"
		style="grid-template-columns: repeat({comparison.columns.length}, minmax(0, 1fr));"
	>
		{#each comparison.columns as col (col.id)}
			{@const metrics = comparison.metricsByFontId[col.fontId]}
			<div class="flex flex-col gap-2 border border-border p-3">
				<FontFamilyCombobox
					entries={catalog}
					value={col.family}
					onSelect={(entry) => comparison.updateColumnFont(col.id, entry.family, entry.id)}
				/>
				{#if metrics?.status === 'loading'}
					<p class="text-muted-foreground text-xs">Loading metrics…</p>
				{:else if metrics?.status === 'error'}
					<p class="text-destructive text-xs">{metrics.message}</p>
				{/if}
				<div class="flex flex-wrap items-center gap-2">
					{#if col.id === comparison.baseId}
						<Badge>Base</Badge>
					{:else}
						<Button type="button" variant="outline" size="sm" onclick={() => comparison.setBase(col.id)}>
							Set as base
						</Button>
					{/if}
					<Button
						type="button"
						variant="ghost"
						size="sm"
						disabled={comparison.columns.length === 2}
						onclick={() => comparison.removeColumn(col.id)}
					>
						Remove
					</Button>
				</div>
			</div>
		{/each}
	</div>

	<SizeLadder
		columns={comparison.columns}
		baseId={comparison.baseId}
		ladderSizes={comparison.ladderSizes}
		previewText={comparison.previewText}
		formatMatched={comparison.formatMatched}
		metricsByFontId={comparison.metricsByFontId}
	/>

	<InlineCompare
		columns={comparison.columns}
		previewText={comparison.previewText}
		inlineStep={comparison.inlineStep}
		formatMatched={comparison.formatMatched}
	/>
</main>
