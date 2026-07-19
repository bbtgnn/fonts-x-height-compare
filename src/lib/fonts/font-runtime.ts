import opentype from 'opentype.js';
import { extractMetricsFromFont, type OpentypeFontLike } from './metrics';
import { opentypeFontToInlineDraw, type OpenTypeDrawSource } from './opentype-draw';
import type { InlineDrawFont } from './inline-canvas';
import type { MetricsOk } from './types';

export type LoadedFont = {
	metrics: MetricsOk;
	draw: InlineDrawFont;
};

type ParsedFont = OpentypeFontLike & OpenTypeDrawSource;

export type FontRuntimeDeps = {
	fetch: typeof fetch;
	parseBuffer: (buffer: ArrayBuffer) => ParsedFont;
};

const cssLoaded = new Set<string>();
const loadCache = new Map<string, Promise<LoadedFont>>();
const drawCache = new Map<string, InlineDrawFont>();

const defaultDeps: FontRuntimeDeps = {
	fetch: (...args) => globalThis.fetch(...args),
	parseBuffer: (buffer) => opentype.parse(buffer) as unknown as ParsedFont
};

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

async function fetchAndLoad(fontId: string, deps: FontRuntimeDeps): Promise<LoadedFont> {
	const res = await deps.fetch(ttfUrl(fontId));
	if (!res.ok) throw new Error(`Failed to fetch font binary (${res.status})`);
	const buffer = await res.arrayBuffer();
	const font = deps.parseBuffer(buffer);
	const metrics = extractMetricsFromFont(font);
	const draw = opentypeFontToInlineDraw(fontId, font);
	drawCache.set(fontId, draw);
	return { metrics, draw };
}

export function loadFont(fontId: string, deps?: Partial<FontRuntimeDeps>): Promise<LoadedFont> {
	const resolved: FontRuntimeDeps = { ...defaultDeps, ...deps };
	const existing = loadCache.get(fontId);
	if (existing) return existing;

	const promise = (async () => {
		try {
			return await fetchAndLoad(fontId, resolved);
		} catch {
			return await fetchAndLoad(fontId, resolved);
		}
	})();

	loadCache.set(fontId, promise);
	promise.catch(() => {
		loadCache.delete(fontId);
		drawCache.delete(fontId);
	});
	return promise;
}

export function getCachedDrawFont(fontId: string): InlineDrawFont | undefined {
	return drawCache.get(fontId);
}

export function clearFontRuntimeForTests(): void {
	loadCache.clear();
	drawCache.clear();
	cssLoaded.clear();
}
