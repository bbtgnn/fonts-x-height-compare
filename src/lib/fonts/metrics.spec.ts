// src/lib/fonts/metrics.spec.ts
import { describe, it, expect } from 'vitest';
import { resolveXHeightRatio, resolveTypoCapRatios } from './metrics';

function mockFont(opts: {
	unitsPerEm: number;
	sxHeight?: number;
	xGlyphHeight?: number | null;
	sTypoAscender?: number;
	sTypoDescender?: number;
	sCapHeight?: number;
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
			if (ch !== 'x' || opts.xGlyphHeight == null) {
				return { getBoundingBox: () => ({ y1: 0, y2: 0 }) };
			}
			return {
				getBoundingBox: () => ({ y1: 0, y2: opts.xGlyphHeight as number })
			};
		}
	};
}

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
