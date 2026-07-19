<script lang="ts">
	import InlineCompare from '$lib/components/InlineCompare.svelte';
	import SizeLadder from '$lib/components/SizeLadder.svelte';
	import type { InlineDrawFont } from '$lib/fonts/inline-canvas';
	import type { ComparisonColumn, MetricsState } from '$lib/fonts/types';
	import * as Tabs from '$lib/shadcn/components/ui/tabs/index.js';

	let {
		columns,
		baseId,
		ladderSizes,
		previewText,
		formatMatched,
		matchedSizeFor,
		metricsByFontId,
		drawFontFor
	}: {
		columns: ComparisonColumn[];
		baseId: string;
		ladderSizes: number[];
		previewText: string;
		formatMatched: (fontId: string, baseSize: number) => string | null;
		matchedSizeFor: (fontId: string, baseSize: number) => number | null;
		metricsByFontId: Record<string, MetricsState>;
		drawFontFor: (fontId: string) => InlineDrawFont | null;
	} = $props();

	let tab = $state('inline');

	const baseColumn = $derived(columns.find((c) => c.id === baseId) ?? columns[0]);
	const baseMetrics = $derived(baseColumn ? metricsByFontId[baseColumn.fontId] : undefined);
</script>

<Tabs.Root bind:value={tab}>
	<Tabs.List>
		<Tabs.Trigger value="columns">Columns</Tabs.Trigger>
		<Tabs.Trigger value="inline">Inline</Tabs.Trigger>
	</Tabs.List>
	<Tabs.Content value="columns" class="mt-4">
		<SizeLadder
			{columns}
			{baseId}
			{ladderSizes}
			{previewText}
			{formatMatched}
			{metricsByFontId}
		/>
	</Tabs.Content>
	<Tabs.Content value="inline" class="mt-4">
		<InlineCompare
			{columns}
			{ladderSizes}
			{previewText}
			{formatMatched}
			{matchedSizeFor}
			{baseMetrics}
			baseFontId={baseColumn?.fontId ?? ''}
			{metricsByFontId}
			{drawFontFor}
		/>
	</Tabs.Content>
</Tabs.Root>
