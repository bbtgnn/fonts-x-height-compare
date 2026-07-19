<script lang="ts">
	import InlineCanvasRow from '$lib/components/InlineCanvasRow.svelte';
	import type { InlineDrawFont } from '$lib/fonts/inline-canvas';
	import type { ComparisonColumn, MetricsOk, MetricsState } from '$lib/fonts/types';

	let {
		columns,
		ladderSizes,
		previewText,
		formatMatched,
		matchedSizeFor,
		baseMetrics,
		baseFontId,
		metricsByFontId,
		drawFontFor
	}: {
		columns: ComparisonColumn[];
		ladderSizes: number[];
		previewText: string;
		formatMatched: (fontId: string, baseSize: number) => string | null;
		matchedSizeFor: (fontId: string, baseSize: number) => number | null;
		baseMetrics?: MetricsState;
		baseFontId: string;
		metricsByFontId: Record<string, MetricsState>;
		drawFontFor: (fontId: string) => InlineDrawFont | null;
	} = $props();
</script>

<section class="flex flex-col gap-4">
	{#if baseMetrics?.status === 'error'}
		<p class="text-destructive text-sm">Base metrics unavailable</p>
	{:else if baseMetrics?.status !== 'ok'}
		<p class="text-muted-foreground text-sm">Loading metrics…</p>
	{:else}
		{#each ladderSizes as size (size)}
			<InlineCanvasRow
				baseSize={size}
				{columns}
				{previewText}
				{formatMatched}
				{matchedSizeFor}
				baseMetrics={baseMetrics as MetricsOk}
				{baseFontId}
				{metricsByFontId}
				{drawFontFor}
			/>
		{/each}
	{/if}
</section>
