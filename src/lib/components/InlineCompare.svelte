<script lang="ts">
	import type { ComparisonColumn } from '$lib/fonts/types';

	let {
		columns,
		previewText,
		inlineStep,
		formatMatched
	}: {
		columns: ComparisonColumn[];
		previewText: string;
		inlineStep: number;
		formatMatched: (fontId: string, baseSize: number) => string | null;
	} = $props();
</script>

<section class="flex flex-col gap-2 border-t border-border pt-4">
	<h2 class="text-sm font-medium">Inline compare ({inlineStep}px base)</h2>
	<p class="leading-relaxed">
		{#each columns as col, i (col.id)}
			{#if i > 0}<span class="text-muted-foreground"> · </span>{/if}
			<span
				style="font-family: '{col.family}', sans-serif; font-size: {formatMatched(
					col.fontId,
					inlineStep
				) ?? 'inherit'}; font-weight: 400;"
			>
				{previewText}
			</span>
		{/each}
	</p>
</section>
