<script lang="ts">
	import type { ComparisonColumn, MetricsState } from '$lib/fonts/types';

	let {
		columns,
		baseId,
		ladderSizes,
		previewText,
		formatMatched,
		metricsByFontId
	}: {
		columns: ComparisonColumn[];
		baseId: string;
		ladderSizes: number[];
		previewText: string;
		formatMatched: (fontId: string, baseSize: number) => string | null;
		metricsByFontId: Record<string, MetricsState>;
	} = $props();

	const baseColumn = $derived(columns.find((c) => c.id === baseId) ?? columns[0]);
	const baseMetrics = $derived(baseColumn ? metricsByFontId[baseColumn.fontId] : undefined);
</script>

<section class="flex flex-col gap-4">
	<h2 class="text-sm font-medium">Size ladder</h2>

	{#if baseMetrics?.status === 'error'}
		<p class="text-destructive text-sm">Base metrics unavailable</p>
	{:else}
		<div
			class="grid gap-x-4 gap-y-6"
			style="grid-template-columns: 4rem repeat({columns.length}, minmax(0, 1fr));"
		>
			<div></div>
			{#each columns as col (col.id)}
				{@const metrics = metricsByFontId[col.fontId]}
				<div class="flex flex-col gap-0.5">
					<div class="text-muted-foreground truncate text-xs font-medium">{col.family}</div>
					{#if metrics?.status === 'loading'}
						<span class="text-muted-foreground text-xs">Loading…</span>
					{:else if metrics?.status === 'error'}
						<span class="text-destructive text-xs">{metrics.message}</span>
					{/if}
				</div>
			{/each}

			{#each ladderSizes as size (size)}
				<div class="text-muted-foreground pt-1 text-xs tabular-nums">{size}px</div>
				{#each columns as col (col.id)}
					{@const metrics = metricsByFontId[col.fontId]}
					<div class="flex flex-col gap-1 border border-border p-3">
						{#if metrics?.status === 'loading'}
							<p class="text-muted-foreground text-sm">Loading…</p>
							<span class="text-muted-foreground text-xs">—</span>
						{:else if metrics?.status === 'error'}
							<p class="text-destructive text-sm">{metrics.message}</p>
							<span class="text-muted-foreground text-xs">—</span>
						{:else}
							<p
								style="font-family: '{col.family}', sans-serif; font-size: {formatMatched(
									col.fontId,
									size
								) ?? 'inherit'}; font-weight: 400;"
							>
								{previewText}
							</p>
							<span class="text-muted-foreground text-xs">
								{formatMatched(col.fontId, size) ?? '—'}
							</span>
						{/if}
					</div>
				{/each}
			{/each}
		</div>
	{/if}
</section>
