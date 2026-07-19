// src/lib/fonts/loader.ts
import opentype from 'opentype.js';
import type { Font } from 'opentype.js';
import { parseFontBuffer } from './metrics';
import type { MetricsOk } from './types';

const cssLoaded = new Set<string>();
const metricsCache = new Map<string, Promise<MetricsOk>>();
const fontCache = new Map<string, Font>();

export function getCachedFont(fontId: string): Font | undefined {
	return fontCache.get(fontId);
}

export function ensureGoogleCss(family: string): void {
	if (typeof document === 'undefined') return;
	if (cssLoaded.has(family)) return;
	const link = document.createElement('link');
	link.rel = 'stylesheet';
	link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@400&display=swap`;
	document.head.appendChild(link);
	cssLoaded.add(family);
}

function ttfUrl(fontId: string): string {
	return `https://cdn.jsdelivr.net/fontsource/fonts/${fontId}@latest/latin-400-normal.ttf`;
}

async function fetchAndParse(fontId: string): Promise<MetricsOk> {
	const res = await fetch(ttfUrl(fontId));
	if (!res.ok) throw new Error(`Failed to fetch font binary (${res.status})`);
	const buffer = await res.arrayBuffer();
	// Parse metrics via parseFontBuffer; also keep Font for canvas drawing.
	const metrics = parseFontBuffer(buffer);
	const font = opentype.parse(buffer);
	fontCache.set(fontId, font);
	return metrics;
}

/** Load metrics once per fontId; retries the network/parse once on failure. */
export function loadMetrics(fontId: string): Promise<MetricsOk> {
	const existing = metricsCache.get(fontId);
	if (existing) return existing;

	const promise = (async () => {
		try {
			return await fetchAndParse(fontId);
		} catch {
			return await fetchAndParse(fontId);
		}
	})();

	metricsCache.set(fontId, promise);
	promise.catch(() => {
		metricsCache.delete(fontId);
	});
	return promise;
}

export function clearMetricsCacheForTests(): void {
	metricsCache.clear();
	fontCache.clear();
}
