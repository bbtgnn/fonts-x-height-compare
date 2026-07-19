import { describe, it, expect, vi } from 'vitest';
import { createComparison } from './comparison.svelte';

const fakeDraw = {
	fontId: 'inter',
	getAdvanceWidth: () => 1,
	draw: () => {}
};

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
