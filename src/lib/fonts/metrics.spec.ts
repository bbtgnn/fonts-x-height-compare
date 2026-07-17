// src/lib/fonts/metrics.spec.ts
import { describe, it, expect } from 'vitest';
import { resolveXHeightRatio } from './metrics';

function mockFont(opts: {
	unitsPerEm: number;
	sxHeight?: number;
	xGlyphHeight?: number | null;
}) {
	return {
		unitsPerEm: opts.unitsPerEm,
		tables: {
			os2: opts.sxHeight === undefined ? undefined : { sxHeight: opts.sxHeight }
		},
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
