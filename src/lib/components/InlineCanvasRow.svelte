<script lang="ts">
	import { getCachedFont } from '$lib/fonts/loader';
	import {
		computeRowLayout,
		drawInlineRow,
		sizeCanvasForDpr,
		type InlineDrawFont
	} from '$lib/fonts/inline-canvas';
	import type { ComparisonColumn, MetricsOk, MetricsState } from '$lib/fonts/types';

	let {
		baseSize,
		columns,
		previewText,
		formatMatched,
		matchedSizeFor,
		baseMetrics,
		baseFontId,
		metricsByFontId
	}: {
		baseSize: number;
		columns: ComparisonColumn[];
		previewText: string;
		formatMatched: (fontId: string, baseSize: number) => string | null;
		matchedSizeFor: (fontId: string, baseSize: number) => number | null;
		baseMetrics: MetricsOk;
		baseFontId: string;
		metricsByFontId: Record<string, MetricsState>;
	} = $props();

	let canvas: HTMLCanvasElement | undefined = $state();

	function toDrawFont(fontId: string): InlineDrawFont | null {
		const font = getCachedFont(fontId);
		if (!font) return null;
		return {
			fontId,
			getAdvanceWidth: (text, fontSize) => font.getAdvanceWidth(text, fontSize),
			draw: (ctx, text, x, y, fontSize) => font.draw(ctx, text, x, y, fontSize)
		};
	}

	$effect(() => {
		if (!canvas) return;
		const baseFont = toDrawFont(baseFontId);
		if (!baseFont) return;

		const ready = columns.flatMap((col) => {
			const metrics = metricsByFontId[col.fontId];
			const fontSize = matchedSizeFor(col.fontId, baseSize);
			const drawFont = toDrawFont(col.fontId);
			if (metrics?.status !== 'ok' || fontSize == null || !drawFont) return [];
			return [{ fontId: col.fontId, fontSize, font: drawFont }];
		});

		const input = {
			previewText,
			baseSize,
			baseMetrics,
			baseFont,
			columns: ready,
			paddingX: 8,
			paddingY: 8,
			separator: ' · '
		};
		const layout = computeRowLayout(input);
		sizeCanvasForDpr(canvas, layout.width, layout.height, window.devicePixelRatio || 1);
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		ctx.clearRect(0, 0, layout.width, layout.height);
		drawInlineRow(ctx, layout, input, {
			guide: 'rgba(0,0,0,0.25)',
			text: '#111',
			separator: 'rgba(0,0,0,0.45)'
		});
	});
</script>

<div class="flex flex-col gap-1 border border-border p-3">
	<div class="text-muted-foreground text-xs tabular-nums">{baseSize}px base</div>
	<canvas bind:this={canvas} class="max-w-full"></canvas>
	<div class="text-muted-foreground flex flex-wrap gap-x-3 gap-y-1 text-xs">
		{#each columns as col (col.id)}
			<span>{col.family}: {formatMatched(col.fontId, baseSize) ?? '—'}</span>
		{/each}
	</div>
</div>
