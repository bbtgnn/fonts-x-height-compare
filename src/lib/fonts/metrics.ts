// src/lib/fonts/metrics.ts
import opentype from 'opentype.js';
import type { MetricSource, MetricsOk } from './types';

/** Minimal surface we read from opentype.js Font */
export type OpentypeFontLike = {
	unitsPerEm: number;
	tables: {
		os2?: {
			sxHeight?: number;
			sTypoAscender?: number;
			sTypoDescender?: number;
			sCapHeight?: number;
		};
	};
	charToGlyph: (char: string) => {
		getBoundingBox: () => { y1: number; y2: number };
	};
};

export function resolveXHeightRatio(font: OpentypeFontLike): {
	ratio: number;
	source: MetricSource;
} {
	const upm = font.unitsPerEm;
	if (!upm || upm <= 0) throw new Error('Invalid unitsPerEm');

	const sx = font.tables.os2?.sxHeight;
	if (typeof sx === 'number' && sx > 0) {
		return { ratio: sx / upm, source: 'os2' };
	}

	const glyph = font.charToGlyph('x');
	const box = glyph.getBoundingBox();
	const height = box.y2 - box.y1;
	if (height > 0) {
		return { ratio: height / upm, source: 'glyph' };
	}

	throw new Error('x-height metrics unavailable');
}

export function resolveTypoCapRatios(font: OpentypeFontLike): {
	ascenderRatio: number;
	descenderRatio: number;
	capHeightRatio: number;
} {
	const upm = font.unitsPerEm;
	if (!upm || upm <= 0) throw new Error('Invalid unitsPerEm');

	const asc = font.tables.os2?.sTypoAscender;
	const desc = font.tables.os2?.sTypoDescender;
	const cap = font.tables.os2?.sCapHeight;

	if (typeof asc !== 'number' || asc === 0) {
		throw new Error('ascender metrics unavailable');
	}
	if (typeof desc !== 'number' || desc === 0) {
		throw new Error('descender metrics unavailable');
	}
	if (typeof cap !== 'number' || cap === 0) {
		throw new Error('cap height metrics unavailable');
	}

	return {
		ascenderRatio: asc / upm,
		descenderRatio: desc / upm,
		capHeightRatio: cap / upm
	};
}

export function measureGlyphHeightRatio(font: OpentypeFontLike, char: string): number {
	const upm = font.unitsPerEm;
	if (!upm || upm <= 0) throw new Error('Invalid unitsPerEm');
	const box = font.charToGlyph(char).getBoundingBox();
	const height = box.y2 - box.y1;
	if (height <= 0) throw new Error(`glyph ${char} metrics unavailable`);
	return height / upm;
}

export function resolveTypoCapRatiosFromGlyphs(font: OpentypeFontLike): {
	ascenderRatio: number;
	descenderRatio: number;
	capHeightRatio: number;
} {
	const upm = font.unitsPerEm;
	if (!upm || upm <= 0) throw new Error('Invalid unitsPerEm');

	const capHeightRatio = measureGlyphHeightRatio(font, 'H');

	const ascY2 = Math.max(
		font.charToGlyph('h').getBoundingBox().y2,
		font.charToGlyph('d').getBoundingBox().y2
	);
	if (ascY2 <= 0) throw new Error('ascender metrics unavailable');

	const descY1 = Math.min(
		font.charToGlyph('g').getBoundingBox().y1,
		font.charToGlyph('p').getBoundingBox().y1,
		font.charToGlyph('y').getBoundingBox().y1
	);
	if (descY1 >= 0) throw new Error('descender metrics unavailable');

	return {
		ascenderRatio: ascY2 / upm,
		descenderRatio: descY1 / upm,
		capHeightRatio
	};
}

export function parseFontBuffer(buffer: ArrayBuffer): MetricsOk {
	const font = opentype.parse(buffer);
	const like = font as unknown as OpentypeFontLike;
	const { ratio, source } = resolveXHeightRatio(like);
	const typo = resolveTypoCapRatios(like);
	return { status: 'ok', ratio, source, ...typo };
}
