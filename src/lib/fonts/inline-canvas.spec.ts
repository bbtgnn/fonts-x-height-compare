import { describe, it, expect } from 'vitest';
import { computeGuideYs, computeRowLayout, sizeCanvasForDpr } from './inline-canvas';

describe('computeGuideYs', () => {
	it('places guides from baseline using base ratios', () => {
		const guides = computeGuideYs(100, 100, {
			ratio: 0.5,
			ascenderRatio: 0.8,
			descenderRatio: -0.2,
			capHeightRatio: 0.7
		});
		expect(guides).toEqual([
			{ id: 'baseline', y: 100 },
			{ id: 'xHeight', y: 50 },
			{ id: 'capHeight', y: 30 },
			{ id: 'ascender', y: 20 },
			{ id: 'descender', y: 120 }
		]);
	});
});

describe('computeRowLayout', () => {
	it('sums advances and separator with base font', () => {
		const advance = (t: string, s: number) => t.length * s * 0.5;
		const baseFont = {
			fontId: 'base',
			getAdvanceWidth: advance,
			draw: () => {}
		};
		const layout = computeRowLayout({
			previewText: 'ab',
			baseSize: 100,
			baseFont,
			baseMetrics: {
				ratio: 0.5,
				ascenderRatio: 0.8,
				descenderRatio: -0.2,
				capHeightRatio: 0.7
			},
			columns: [
				{
					fontId: 'a',
					fontSize: 100,
					font: { fontId: 'a', getAdvanceWidth: advance, draw: () => {} }
				},
				{
					fontId: 'b',
					fontSize: 100,
					font: { fontId: 'b', getAdvanceWidth: advance, draw: () => {} }
				}
			],
			paddingX: 0,
			paddingY: 0,
			separator: ' · '
		});
		// 2 chars * 100 * 0.5 = 100 per column; separator ' · ' length 3 → 150
		expect(layout.width).toBe(100 + 150 + 100);
		expect(layout.height).toBe((0.8 - -0.2) * 100); // 100
		expect(layout.baselineY).toBe(0.8 * 100);
		expect(layout.segments).toHaveLength(2);
		expect(layout.segments[0]!.x).toBe(0);
		expect(layout.segments[1]!.x).toBe(250);
		expect(layout.guides).toHaveLength(5);
	});

	it('scales row height with baseSize', () => {
		const advance = (t: string, s: number) => t.length * s * 0.5;
		const font = {
			fontId: 'a',
			getAdvanceWidth: advance,
			draw: () => {}
		};
		const metrics = {
			ratio: 0.5,
			ascenderRatio: 0.8,
			descenderRatio: -0.2,
			capHeightRatio: 0.7
		};
		const at12 = computeRowLayout({
			previewText: 'ab',
			baseSize: 12,
			baseFont: font,
			baseMetrics: metrics,
			columns: [{ fontId: 'a', fontSize: 12, font }],
			paddingX: 0,
			paddingY: 0
		});
		const at48 = computeRowLayout({
			previewText: 'ab',
			baseSize: 48,
			baseFont: font,
			baseMetrics: metrics,
			columns: [{ fontId: 'a', fontSize: 48, font }],
			paddingX: 0,
			paddingY: 0
		});
		expect(at12.height).toBe(12);
		expect(at48.height).toBe(48);
		expect(at48.height / at12.height).toBe(4);
	});
});

describe('sizeCanvasForDpr', () => {
	it('sets backing store and CSS size so ladder height tracks baseSize', () => {
		const canvas = {
			width: 0,
			height: 0,
			style: { width: '', height: '' } as CSSStyleDeclaration,
			getContext: () =>
				({
					setTransform: () => {}
				}) as unknown as CanvasRenderingContext2D
		} as unknown as HTMLCanvasElement;

		sizeCanvasForDpr(canvas, 800, 60, 2);

		expect(canvas.width).toBe(1600);
		expect(canvas.height).toBe(120);
		expect(canvas.style.width).toBe('800px');
		expect(canvas.style.height).toBe('60px');
	});
});
