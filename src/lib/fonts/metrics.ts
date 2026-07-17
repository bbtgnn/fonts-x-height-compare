// src/lib/fonts/metrics.ts
import opentype from 'opentype.js';
import type { MetricSource, MetricsOk } from './types';

/** Minimal surface we read from opentype.js Font */
export type OpentypeFontLike = {
	unitsPerEm: number;
	tables: { os2?: { sxHeight?: number } };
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

export function parseFontBuffer(buffer: ArrayBuffer): MetricsOk {
	const font = opentype.parse(buffer);
	const { ratio, source } = resolveXHeightRatio(font as unknown as OpentypeFontLike);
	return { status: 'ok', ratio, source };
}
