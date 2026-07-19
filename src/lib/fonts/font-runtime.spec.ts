import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
	loadFont,
	getCachedDrawFont,
	clearFontRuntimeForTests
} from './font-runtime';

function fakeParsedFont() {
	return {
		unitsPerEm: 1000,
		tables: { os2: { sxHeight: 500, sTypoAscender: 800, sTypoDescender: -200, sCapHeight: 700 } },
		charToGlyph: (ch: string) => ({
			getBoundingBox: () => ({ y1: 0, y2: 500 }),
			getPath: () => ({ draw: () => {} })
		}),
		getAdvanceWidth: () => 10
	};
}

describe('font-runtime', () => {
	beforeEach(() => {
		clearFontRuntimeForTests();
	});

	it('loadFont returns metrics and draw from a single parse', async () => {
		const parseBuffer = vi.fn(() => fakeParsedFont());
		const fetchImpl = vi.fn(async () => ({
			ok: true,
			arrayBuffer: async () => new ArrayBuffer(8)
		})) as unknown as typeof fetch;

		const loaded = await loadFont('inter', { fetch: fetchImpl, parseBuffer });
		expect(loaded.metrics.status).toBe('ok');
		expect(loaded.metrics.ratio).toBe(0.5);
		expect(loaded.draw.fontId).toBe('inter');
		expect(loaded.draw.getAdvanceWidth('a', 16)).toBe(10);
		expect(parseBuffer).toHaveBeenCalledTimes(1);
		expect(getCachedDrawFont('inter')).toBe(loaded.draw);
	});

	it('loadFont dedupes in-flight loads for the same fontId', async () => {
		const parseBuffer = vi.fn(() => fakeParsedFont());
		let resolveFetch!: (v: unknown) => void;
		const fetchImpl = vi.fn(
			() =>
				new Promise((resolve) => {
					resolveFetch = resolve;
				})
		) as unknown as typeof fetch;

		const a = loadFont('inter', { fetch: fetchImpl, parseBuffer });
		const b = loadFont('inter', { fetch: fetchImpl, parseBuffer });
		resolveFetch!({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) });
		const [la, lb] = await Promise.all([a, b]);
		expect(la.draw).toBe(lb.draw);
		expect(fetchImpl).toHaveBeenCalledTimes(1);
		expect(parseBuffer).toHaveBeenCalledTimes(1);
	});

	it('loadFont retries fetch once on failure then succeeds', async () => {
		const parseBuffer = vi.fn(() => fakeParsedFont());
		const fetchImpl = vi
			.fn()
			.mockResolvedValueOnce({ ok: false, status: 500 })
			.mockResolvedValueOnce({
				ok: true,
				arrayBuffer: async () => new ArrayBuffer(8)
			}) as unknown as typeof fetch;

		const loaded = await loadFont('inter', { fetch: fetchImpl, parseBuffer });
		expect(loaded.metrics.ratio).toBe(0.5);
		expect(fetchImpl).toHaveBeenCalledTimes(2);
	});

	it('clears cache entry when load ultimately fails', async () => {
		const fetchImpl = vi.fn(async () => ({ ok: false, status: 404 })) as unknown as typeof fetch;
		await expect(
			loadFont('missing', { fetch: fetchImpl, parseBuffer: () => fakeParsedFont() })
		).rejects.toThrow();
		// Second call should attempt fetch again (not stuck on rejected promise)
		await expect(
			loadFont('missing', { fetch: fetchImpl, parseBuffer: () => fakeParsedFont() })
		).rejects.toThrow();
		expect(fetchImpl).toHaveBeenCalledTimes(4); // 2 attempts × 2 loadFont calls
	});
});
