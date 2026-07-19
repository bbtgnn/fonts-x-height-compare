import type { MetricsOk } from './types';

export type GuideLineId = 'baseline' | 'xHeight' | 'capHeight' | 'ascender' | 'descender';

export type InlineDrawFont = {
	fontId: string;
	getAdvanceWidth: (text: string, fontSize: number) => number;
	draw: (
		ctx: CanvasRenderingContext2D,
		text: string,
		x: number,
		y: number,
		fontSize: number
	) => void;
};

export type InlineRowInput = {
	previewText: string;
	baseSize: number;
	baseFont: InlineDrawFont;
	baseMetrics: Pick<
		MetricsOk,
		'ratio' | 'ascenderRatio' | 'descenderRatio' | 'capHeightRatio'
	>;
	columns: { fontId: string; fontSize: number; font: InlineDrawFont }[];
	paddingX?: number;
	paddingY?: number;
	separator?: string;
};

export type RowLayout = {
	width: number;
	height: number;
	baselineY: number;
	guides: { id: GuideLineId; y: number }[];
	segments: { fontId: string; x: number; fontSize: number }[];
};

export function computeGuideYs(
	baselineY: number,
	baseSize: number,
	m: InlineRowInput['baseMetrics']
): { id: GuideLineId; y: number }[] {
	return [
		{ id: 'baseline', y: baselineY },
		{ id: 'xHeight', y: baselineY - m.ratio * baseSize },
		{ id: 'capHeight', y: baselineY - m.capHeightRatio * baseSize },
		{ id: 'ascender', y: baselineY - m.ascenderRatio * baseSize },
		{ id: 'descender', y: baselineY - m.descenderRatio * baseSize }
	];
}

export function computeRowLayout(input: InlineRowInput): RowLayout {
	const paddingX = input.paddingX ?? 0;
	const paddingY = input.paddingY ?? 0;
	const separator = input.separator ?? ' · ';

	const baselineY = paddingY + input.baseMetrics.ascenderRatio * input.baseSize;
	const height =
		paddingY * 2 +
		(input.baseMetrics.ascenderRatio - input.baseMetrics.descenderRatio) * input.baseSize;

	let contentWidth = 0;
	const segments: RowLayout['segments'] = [];

	for (let i = 0; i < input.columns.length; i++) {
		const col = input.columns[i]!;
		segments.push({
			fontId: col.fontId,
			x: paddingX + contentWidth,
			fontSize: col.fontSize
		});
		contentWidth += col.font.getAdvanceWidth(input.previewText, col.fontSize);
		if (i < input.columns.length - 1) {
			contentWidth += input.baseFont.getAdvanceWidth(separator, input.baseSize);
		}
	}

	const width = paddingX * 2 + contentWidth;
	const guides = computeGuideYs(baselineY, input.baseSize, input.baseMetrics);

	return { width, height, baselineY, guides, segments };
}

export function drawInlineRow(
	ctx: CanvasRenderingContext2D,
	layout: RowLayout,
	input: InlineRowInput,
	colors: { guide: string; text: string; separator: string }
): void {
	ctx.save();
	ctx.strokeStyle = colors.guide;
	ctx.lineWidth = 1;
	for (const g of layout.guides) {
		ctx.beginPath();
		ctx.moveTo(0, g.y);
		ctx.lineTo(layout.width, g.y);
		ctx.stroke();
	}
	const sep = input.separator ?? ' · ';
	input.columns.forEach((col, i) => {
		const seg = layout.segments[i]!;
		ctx.fillStyle = colors.text;
		col.font.draw(ctx, input.previewText, seg.x, layout.baselineY, col.fontSize);
		if (i < input.columns.length - 1) {
			const sepX = seg.x + col.font.getAdvanceWidth(input.previewText, col.fontSize);
			ctx.fillStyle = colors.separator;
			input.baseFont.draw(ctx, sep, sepX, layout.baselineY, input.baseSize);
		}
	});
	ctx.restore();
}

export function sizeCanvasForDpr(
	canvas: HTMLCanvasElement,
	cssWidth: number,
	cssHeight: number,
	dpr: number
): void {
	canvas.width = cssWidth * dpr;
	canvas.height = cssHeight * dpr;
	// Use explicit CSS size so ladder rows stay proportionally taller with baseSize.
	// Wide rows scroll horizontally (wrapper), rather than shrinking via max-width.
	canvas.style.width = `${cssWidth}px`;
	canvas.style.height = `${cssHeight}px`;
	const ctx = canvas.getContext('2d');
	if (ctx) {
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	}
}
