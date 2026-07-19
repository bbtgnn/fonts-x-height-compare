import { describe, it, expect, vi } from 'vitest';
import { createComparison } from './comparison.svelte';

const fakeDraw = {
	fontId: 'inter',
	getAdvanceWidth: () => 1,
	draw: () => {}
};

function okMetrics(ratio: number) {
	return {
		status: 'ok' as const,
		ratio,
		source: 'os2' as const,
		ascenderRatio: 0.8,
		descenderRatio: -0.2,
		capHeightRatio: 0.7
	};
}

function drawFor(fontId: string) {
	return { fontId, getAdvanceWidth: () => 1, draw: () => {} };
}

describe('createComparison matching', () => {
	it('matchedSizeFor returns null until both fonts have ok metrics', async () => {
		const loadFont = vi.fn(async (fontId: string) => ({
			metrics: okMetrics(fontId === 'inter' ? 0.5 : 0.25),
			draw: drawFor(fontId)
		}));
		const cmp = createComparison('', {
			loadFont,
			ensureGoogleCss: () => {}
		});
		expect(cmp.matchedSizeFor('roboto', 16)).toBeNull();
		await cmp.ensureColumnMetrics(cmp.columns[0]!);
		expect(cmp.matchedSizeFor('roboto', 16)).toBeNull();
		await cmp.ensureColumnMetrics(cmp.columns[1]!);
		expect(cmp.matchedSizeFor('inter', 16)).toBe(16);
		expect(cmp.matchedSizeFor('roboto', 16)).toBe(32);
	});

	it('correction off returns base px for every column once metrics are ok', async () => {
		const loadFont = vi.fn(async (fontId: string) => ({
			metrics: okMetrics(fontId === 'inter' ? 0.5 : 0.25),
			draw: drawFor(fontId)
		}));
		const cmp = createComparison('', {
			loadFont,
			ensureGoogleCss: () => {}
		});
		await cmp.ensureAllMetrics();
		cmp.correctionEnabled = false;
		expect(cmp.matchedSizeFor('roboto', 16)).toBe(16);
		expect(cmp.formatMatched('roboto', 16)).toBe('16.0px');
	});
});

describe('createComparison font runtime', () => {
	it('stores metrics and exposes drawFontFor after ensureColumnMetrics', async () => {
		const loadFont = vi.fn(async () => ({
			metrics: {
				status: 'ok' as const,
				ratio: 0.5,
				source: 'os2' as const,
				ascenderRatio: 0.8,
				descenderRatio: -0.2,
				capHeightRatio: 0.7
			},
			draw: fakeDraw
		}));
		const cmp = createComparison('', {
			loadFont,
			ensureGoogleCss: () => {}
		});
		const col = cmp.columns[0]!;
		await cmp.ensureColumnMetrics(col);
		expect(cmp.metricsByFontId[col.fontId]?.status).toBe('ok');
		expect(cmp.drawFontFor(col.fontId)).toBe(fakeDraw);
		expect(loadFont).toHaveBeenCalledWith('inter');
	});
});
