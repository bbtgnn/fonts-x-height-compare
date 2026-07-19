// src/lib/fonts/metrics.spec.ts
import { describe, it, expect } from 'vitest';
import {
	extractMetricsFromFont,
	resolveXHeightRatio,
	resolveTypoCapRatios,
	measureGlyphHeightRatio,
	resolveTypoCapRatiosFromGlyphs
} from './metrics';

function mockFont(opts: {
	unitsPerEm: number;
	sxHeight?: number;
	xGlyphHeight?: number | null;
	sTypoAscender?: number;
	sTypoDescender?: number;
	sCapHeight?: number;
	glyphBoxes?: Record<string, { y1: number; y2: number }>;
}) {
	const os2: Record<string, number> = {};
	if (opts.sxHeight !== undefined) os2.sxHeight = opts.sxHeight;
	if (opts.sTypoAscender !== undefined) os2.sTypoAscender = opts.sTypoAscender;
	if (opts.sTypoDescender !== undefined) os2.sTypoDescender = opts.sTypoDescender;
	if (opts.sCapHeight !== undefined) os2.sCapHeight = opts.sCapHeight;
	return {
		unitsPerEm: opts.unitsPerEm,
		tables: { os2: Object.keys(os2).length ? os2 : undefined },
		charToGlyph(ch: string) {
			const box = opts.glyphBoxes?.[ch];
			if (box) {
				return { getBoundingBox: () => box };
			}
			if (ch !== 'x' || opts.xGlyphHeight == null) {
				return { getBoundingBox: () => ({ y1: 0, y2: 0 }) };
			}
			return {
				getBoundingBox: () => ({ y1: 0, y2: opts.xGlyphHeight as number })
			};
		}
	};
}

it('extractMetricsFromFont returns ok metrics without re-parsing', () => {
	const font = {
		unitsPerEm: 1000,
		tables: { os2: { sxHeight: 500, sTypoAscender: 800, sTypoDescender: -200, sCapHeight: 700 } },
		charToGlyph: () => ({ getBoundingBox: () => ({ y1: 0, y2: 500 }) })
	};
	const m = extractMetricsFromFont(font);
	expect(m).toEqual({
		status: 'ok',
		ratio: 0.5,
		source: 'os2',
		ascenderRatio: 0.8,
		descenderRatio: -0.2,
		capHeightRatio: 0.7
	});
});

describe('resolveXHeightRatio', () => {
	it('prefers OS/2 sxHeight when present and positive', () => {
		const result = resolveXHeightRatio(mockFont({ unitsPerEm: 1000, sxHeight: 500 }));
		expect(result).toEqual({ ratio: 0.5, source: 'os2' });
	});

	it('falls back to glyph x when sxHeight missing', () => {
		const result = resolveXHeightRatio(
			mockFont({ unitsPerEm: 1000, xGlyphHeight: 400 })
		);
		expect(result).toEqual({ ratio: 0.4, source: 'glyph' });
	});

	it('falls back when sxHeight is zero', () => {
		const result = resolveXHeightRatio(
			mockFont({ unitsPerEm: 1000, sxHeight: 0, xGlyphHeight: 450 })
		);
		expect(result).toEqual({ ratio: 0.45, source: 'glyph' });
	});

	it('falls back when OS/2 sxHeight disagrees with glyph x (Acme-style)', () => {
		// Acme ships sxHeight=107 while glyph x spans ~520 units.
		const result = resolveXHeightRatio(
			mockFont({ unitsPerEm: 1000, sxHeight: 107, xGlyphHeight: 520 })
		);
		expect(result).toEqual({ ratio: 0.52, source: 'glyph' });
	});

	it('keeps OS/2 when sxHeight is close to glyph x', () => {
		const result = resolveXHeightRatio(
			mockFont({ unitsPerEm: 1000, sxHeight: 500, xGlyphHeight: 510 })
		);
		expect(result).toEqual({ ratio: 0.5, source: 'os2' });
	});

	it('throws when neither metric is available', () => {
		expect(() =>
			resolveXHeightRatio(mockFont({ unitsPerEm: 1000, sxHeight: 0, xGlyphHeight: null }))
		).toThrow(/unavailable/i);
	});
});

describe('resolveTypoCapRatios', () => {
	it('reads OS/2 typo ascender, descender, and cap height', () => {
		const result = resolveTypoCapRatios(
			mockFont({
				unitsPerEm: 1000,
				sTypoAscender: 800,
				sTypoDescender: -200,
				sCapHeight: 700
			})
		);
		expect(result).toEqual({
			ascenderRatio: 0.8,
			descenderRatio: -0.2,
			capHeightRatio: 0.7
		});
	});

	it('throws when sCapHeight is missing', () => {
		expect(() =>
			resolveTypoCapRatios(
				mockFont({
					unitsPerEm: 1000,
					sTypoAscender: 800,
					sTypoDescender: -200
				})
			)
		).toThrow(/cap|unavailable/i);
	});

	it('falls back to glyph H when sCapHeight is missing (OS/2 v1)', () => {
		const result = resolveTypoCapRatios(
			mockFont({
				unitsPerEm: 1000,
				sTypoAscender: 800,
				sTypoDescender: -200,
				glyphBoxes: { H: { y1: 0, y2: 600 } }
			})
		);
		expect(result).toEqual({
			ascenderRatio: 0.8,
			descenderRatio: -0.2,
			capHeightRatio: 0.6
		});
	});

	it('throws when sTypoAscender is zero', () => {
		expect(() =>
			resolveTypoCapRatios(
				mockFont({
					unitsPerEm: 1000,
					sTypoAscender: 0,
					sTypoDescender: -200,
					sCapHeight: 700
				})
			)
		).toThrow(/ascender|unavailable/i);
	});

	it('throws when sTypoDescender is zero', () => {
		expect(() =>
			resolveTypoCapRatios(
				mockFont({
					unitsPerEm: 1000,
					sTypoAscender: 800,
					sTypoDescender: 0,
					sCapHeight: 700
				})
			)
		).toThrow(/descender|unavailable/i);
	});
});

describe('glyph typo/cap fallbacks (unused by parse)', () => {
	it('measureGlyphHeightRatio uses bounding box height', () => {
		const font = mockFont({
			unitsPerEm: 1000,
			glyphBoxes: { H: { y1: 0, y2: 700 } }
		});
		expect(measureGlyphHeightRatio(font, 'H')).toBe(0.7);
	});

	it('resolveTypoCapRatiosFromGlyphs uses H / h|d / g|p|y', () => {
		const font = mockFont({
			unitsPerEm: 1000,
			glyphBoxes: {
				H: { y1: 0, y2: 700 },
				h: { y1: 0, y2: 800 },
				d: { y1: 0, y2: 750 },
				g: { y1: -250, y2: 500 },
				p: { y1: -200, y2: 500 },
				y: { y1: -220, y2: 500 }
			}
		});
		expect(resolveTypoCapRatiosFromGlyphs(font)).toEqual({
			ascenderRatio: 0.8,
			descenderRatio: -0.25,
			capHeightRatio: 0.7
		});
	});
});
