<script lang="ts">
	import type { ComparisonColumn, MetricsState } from '$lib/fonts/types';

	let {
		columns,
		ladderSizes,
		previewText,
		formatMatched,
		baseMetrics
	}: {
		columns: ComparisonColumn[];
		ladderSizes: number[];
		previewText: string;
		formatMatched: (fontId: string, baseSize: number) => string | null;
		baseMetrics?: MetricsState;
	} = $props();
</script>

<section class="flex flex-col gap-4">
	{#if baseMetrics?.status === 'error'}
		<p class="text-destructive text-sm">Base metrics unavailable</p>
	{:else}
		{#each ladderSizes as size (size)}
			<div class="flex flex-col gap-1 border border-border p-3">
				<div class="text-muted-foreground text-xs tabular-nums">{size}px base</div>
				<p class="leading-relaxed">
					{#each columns as col, i (col.id)}
						{#if i > 0}<span class="text-muted-foreground"> · </span>{/if}
						<span
							style="font-family: '{col.family}', sans-serif; font-size: {formatMatched(
								col.fontId,
								size
							) ?? 'inherit'}; font-weight: 400;"
						>
							{previewText}
						</span>
					{/each}
				</p>
				<div class="text-muted-foreground flex flex-wrap gap-x-3 gap-y-1 text-xs">
					{#each columns as col (col.id)}
						<span>{col.family}: {formatMatched(col.fontId, size) ?? '—'}</span>
					{/each}
				</div>
			</div>
		{/each}
	{/if}
</section>
