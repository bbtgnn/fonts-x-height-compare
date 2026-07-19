// @vitest-environment happy-dom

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

describe('createComparison.bind', () => {
	it('auto-loads metrics when bound and cleans up', async () => {
		const loadFont = vi.fn(async (fontId: string) => ({
			metrics: okMetrics(0.5),
			draw: drawFor(fontId)
		}));
		const cmp = createComparison('', {
			loadFont,
			ensureGoogleCss: () => {}
		});
		const destroy = cmp.bind({ debounceMs: 0, replaceUrl: () => {} });
		await vi.waitFor(() => {
			expect(loadFont).toHaveBeenCalled();
		});
		expect(cmp.metricsByFontId['inter']?.status).toBe('ok');
		destroy();
	});

	it('debounced replaceUrl receives toSearch output', async () => {
		const replaceUrl = vi.fn();
		const cmp = createComparison('', {
			loadFont: async (fontId) => ({ metrics: okMetrics(0.5), draw: drawFor(fontId) }),
			ensureGoogleCss: () => {}
		});
		const destroy = cmp.bind({ debounceMs: 0, replaceUrl });
		await vi.waitFor(() => expect(replaceUrl).toHaveBeenCalled());
		const search = replaceUrl.mock.calls.at(-1)![0] as string;
		expect(search.startsWith('?')).toBe(true);
		expect(search).toContain('fonts=');
		cmp.previewText = 'abc';
		await vi.waitFor(() => {
			expect(replaceUrl.mock.calls.some((c) => String(c[0]).includes('text=abc'))).toBe(true);
		});
		destroy();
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
		expect(cmp.drawFontFor(col.fontId)).toStrictEqual(fakeDraw);
		expect(loadFont).toHaveBeenCalledWith('inter');
	});
});
