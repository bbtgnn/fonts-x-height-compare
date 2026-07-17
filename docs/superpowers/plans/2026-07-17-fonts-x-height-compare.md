# Fonts x-height compare Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a client-only SvelteKit app that compares Google Fonts by matching x-heights across a size ladder, with shareable URL state and visual proof (columns + inline spans).

**Architecture:** Pure modules for matching, URL codec, and metrics; a runes-based comparison state; Fontsource for Regular TTF binaries (opentype.js) + Google Fonts CSS for display; main page UI with shadcn-svelte.

**Tech Stack:** Existing SvelteKit + TypeScript + Tailwind + shadcn-svelte (already scaffolded), bun, vitest, opentype.js, Fontsource CDN/API for catalog + TTF URLs.

## Global Constraints

- Package manager: **bun** (per `AGENTS.md`)
- Svelte 5 **runes** mode is forced in `vite.config.ts` — use `$state` / `$derived` / `$props`, not legacy stores
- shadcn aliases: `$lib/shadcn/components/ui`, `$lib/shadcn/utils` (see `components.json`)
- Adapter: `@sveltejs/adapter-static` — configure SPA fallback; page is client-driven
- Regular weight only; no local file upload in v1
- Matched sizes display to **1 decimal** px
- Defaults: Inter + Roboto (base Inter), ladder `12,16,24,32,48`, preview `The quick brown fox jumps over the lazy dog`, max 6 columns, inline step 16
- Spec: `docs/superpowers/specs/2026-07-17-fonts-x-height-compare-design.md`
- **Do not** re-scaffold SvelteKit or re-run `shadcn-svelte init` — project already set up; only `add` missing UI components
- No automated E2E in v1 (Playwright exists but leave it unused for this feature)
- Unit tests live next to modules as `*.spec.ts` (server vitest project)

---

## File structure

| Path | Responsibility |
| --- | --- |
| `src/lib/fonts/types.ts` | Shared types (`FontEntry`, `MetricsResult`, `ComparisonSnapshot`, …) |
| `src/lib/fonts/size-matcher.ts` | Pure `matchSize` + `formatPx` |
| `src/lib/fonts/size-matcher.spec.ts` | Unit tests |
| `src/lib/fonts/url-state.ts` | Encode/decode query ↔ snapshot |
| `src/lib/fonts/url-state.spec.ts` | Unit tests |
| `src/lib/fonts/metrics.ts` | `resolveXHeightRatio` + `parseFontMetrics` (opentype) |
| `src/lib/fonts/metrics.spec.ts` | Unit tests with mock font objects |
| `src/lib/fonts/catalog.ts` | Load/filter family list |
| `src/lib/fonts/catalog.spec.ts` | Filter tests |
| `src/lib/fonts/google-fonts-families.json` | `{ family, id }[]` snapshot from Fontsource (Vite-importable) |
| `scripts/fetch-font-catalog.ts` | One-shot generator for the JSON |
| `src/lib/fonts/loader.ts` | Inject Google CSS; fetch TTF (retry once); parse metrics |
| `src/lib/fonts/comparison.svelte.ts` | Runes state + derived matched sizes + URL sync helpers |
| `src/lib/components/FontFamilyCombobox.svelte` | Searchable family picker |
| `src/lib/components/ComparisonToolbar.svelte` | Preview text + add font |
| `src/lib/components/SizeLadder.svelte` | Ladder grid |
| `src/lib/components/InlineCompare.svelte` | Multi-span line |
| `src/routes/+page.svelte` | Compose UI + wire state |
| `src/routes/+page.ts` | `ssr = false` for static SPA |

---

### Task 1: Size matcher (pure)

**Files:**
- Create: `src/lib/fonts/types.ts`
- Create: `src/lib/fonts/size-matcher.ts`
- Test: `src/lib/fonts/size-matcher.spec.ts`

**Interfaces:**
- Produces: `matchSize(baseSizePx, baseRatio, targetRatio): number`, `formatPx(size): string`

- [ ] **Step 1: Write the failing test**

```ts
// src/lib/fonts/size-matcher.spec.ts
import { describe, it, expect } from 'vitest';
import { matchSize, formatPx } from './size-matcher';

describe('matchSize', () => {
	it('returns base size when ratios are equal', () => {
		expect(matchSize(16, 0.5, 0.5)).toBe(16);
	});

	it('scales up when target has smaller x-height ratio', () => {
		// base ratio 0.5, target 0.25 → target must be 2× base size
		expect(matchSize(16, 0.5, 0.25)).toBe(32);
	});

	it('scales down when target has larger x-height ratio', () => {
		expect(matchSize(16, 0.5, 1)).toBe(8);
	});
});

describe('formatPx', () => {
	it('formats to one decimal', () => {
		expect(formatPx(14.234)).toBe('14.2px');
		expect(formatPx(16)).toBe('16.0px');
	});
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun run test:unit -- --run src/lib/fonts/size-matcher.spec.ts`

Expected: FAIL (module not found)

- [ ] **Step 3: Write minimal implementation**

```ts
// src/lib/fonts/types.ts
export type MetricSource = 'os2' | 'glyph';

export type FontEntry = {
	family: string;
	id: string;
};

export type MetricsOk = {
	status: 'ok';
	ratio: number;
	source: MetricSource;
};

export type MetricsPending = { status: 'idle' | 'loading' };
export type MetricsError = { status: 'error'; message: string };
export type MetricsState = MetricsOk | MetricsPending | MetricsError;

export type ComparisonColumn = {
	id: string;
	family: string;
	fontId: string;
};

export type ComparisonSnapshot = {
	columns: { family: string; fontId: string }[];
	baseIndex: number;
	previewText: string;
	ladderSizes: number[];
	inlineStep: number;
};
```

```ts
// src/lib/fonts/size-matcher.ts
/** Matched CSS px so target font shares the base font's x-height at baseSizePx. */
export function matchSize(baseSizePx: number, baseRatio: number, targetRatio: number): number {
	if (baseRatio <= 0 || targetRatio <= 0) {
		throw new Error('ratios must be positive');
	}
	return baseSizePx * (baseRatio / targetRatio);
}

export function formatPx(size: number): string {
	return `${size.toFixed(1)}px`;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `bun run test:unit -- --run src/lib/fonts/size-matcher.spec.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/fonts/types.ts src/lib/fonts/size-matcher.ts src/lib/fonts/size-matcher.spec.ts
git commit -m "feat: add x-height size matcher helpers"
```

---

### Task 2: URL state encode/decode

**Files:**
- Create: `src/lib/fonts/url-state.ts`
- Test: `src/lib/fonts/url-state.spec.ts`

**Interfaces:**
- Consumes: `ComparisonSnapshot` from `types.ts`
- Produces: `DEFAULT_SNAPSHOT`, `parseComparisonSearch(search: string): ComparisonSnapshot`, `toComparisonSearch(snapshot: ComparisonSnapshot): string`

- [ ] **Step 1: Write the failing test**

```ts
// src/lib/fonts/url-state.spec.ts
import { describe, it, expect } from 'vitest';
import { DEFAULT_SNAPSHOT, parseComparisonSearch, toComparisonSearch } from './url-state';

describe('url-state', () => {
	it('round-trips a full snapshot', () => {
		const snap = {
			columns: [
				{ family: 'Inter', fontId: 'inter' },
				{ family: 'Roboto', fontId: 'roboto' }
			],
			baseIndex: 1,
			previewText: 'Hello',
			ladderSizes: [12, 16, 24],
			inlineStep: 16
		};
		const encoded = toComparisonSearch(snap);
		expect(parseComparisonSearch(encoded)).toEqual(snap);
	});

	it('returns defaults for empty/invalid input', () => {
		expect(parseComparisonSearch('')).toEqual(DEFAULT_SNAPSHOT);
		expect(parseComparisonSearch('?fonts=&base=99&ladder=nope')).toMatchObject({
			columns: DEFAULT_SNAPSHOT.columns,
			baseIndex: 0
		});
	});

	it('clamps base index into range', () => {
		const parsed = parseComparisonSearch('?fonts=Inter,Roboto&base=9');
		expect(parsed.baseIndex).toBe(0);
	});
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun run test:unit -- --run src/lib/fonts/url-state.spec.ts`

Expected: FAIL

- [ ] **Step 3: Write minimal implementation**

```ts
// src/lib/fonts/url-state.ts
import type { ComparisonSnapshot } from './types';

export const DEFAULT_SNAPSHOT: ComparisonSnapshot = {
	columns: [
		{ family: 'Inter', fontId: 'inter' },
		{ family: 'Roboto', fontId: 'roboto' }
	],
	baseIndex: 0,
	previewText: 'The quick brown fox jumps over the lazy dog',
	ladderSizes: [12, 16, 24, 32, 48],
	inlineStep: 16
};

export function toComparisonSearch(snapshot: ComparisonSnapshot): string {
	const params = new URLSearchParams();
	params.set('fonts', snapshot.columns.map((c) => c.family).join(','));
	params.set('ids', snapshot.columns.map((c) => c.fontId).join(','));
	params.set('base', String(snapshot.baseIndex));
	params.set('text', snapshot.previewText);
	params.set('ladder', snapshot.ladderSizes.join(','));
	params.set('inline', String(snapshot.inlineStep));
	return `?${params.toString()}`;
}

export function parseComparisonSearch(search: string): ComparisonSnapshot {
	const q = search.startsWith('?') ? search.slice(1) : search;
	const params = new URLSearchParams(q);

	const families = (params.get('fonts') ?? '')
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);
	const ids = (params.get('ids') ?? '')
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);

	let columns = DEFAULT_SNAPSHOT.columns;
	if (families.length >= 2) {
		columns = families.slice(0, 6).map((family, i) => ({
			family,
			fontId: ids[i] ?? family.toLowerCase().replace(/\s+/g, '-')
		}));
	}

	let baseIndex = Number.parseInt(params.get('base') ?? '0', 10);
	if (!Number.isFinite(baseIndex) || baseIndex < 0 || baseIndex >= columns.length) {
		baseIndex = 0;
	}

	const previewText = params.get('text')?.trim() || DEFAULT_SNAPSHOT.previewText;

	const ladderRaw = params.get('ladder');
	let ladderSizes = DEFAULT_SNAPSHOT.ladderSizes;
	if (ladderRaw) {
		const parsed = ladderRaw
			.split(',')
			.map((s) => Number.parseFloat(s))
			.filter((n) => Number.isFinite(n) && n > 0);
		if (parsed.length > 0) ladderSizes = parsed;
	}

	let inlineStep = Number.parseFloat(params.get('inline') ?? '');
	if (!Number.isFinite(inlineStep) || inlineStep <= 0) {
		inlineStep = ladderSizes.includes(16) ? 16 : ladderSizes[0]!;
	}

	return { columns, baseIndex, previewText, ladderSizes, inlineStep };
}
```

Note: `ids` is included so Fontsource lookups stay accurate for multi-word families; if absent, derive a slug fallback.

- [ ] **Step 4: Run tests**

Run: `bun run test:unit -- --run src/lib/fonts/url-state.spec.ts`

Expected: PASS (adjust clamp expectation if `base=9` with valid fonts returns `0` as written)

- [ ] **Step 5: Commit**

```bash
git add src/lib/fonts/url-state.ts src/lib/fonts/url-state.spec.ts
git commit -m "feat: encode and decode comparison URL state"
```

---

### Task 3: x-height metrics resolution

**Files:**
- Create: `src/lib/fonts/metrics.ts`
- Test: `src/lib/fonts/metrics.spec.ts`

**Interfaces:**
- Consumes: opentype-like font object
- Produces: `resolveXHeightRatio(font): { ratio, source }`, `parseFontBuffer(buffer: ArrayBuffer): MetricsOk` (throws on failure)

- [ ] **Step 1: Install opentype.js**

```bash
bun add opentype.js
bun add -d @types/opentype.js
```

- [ ] **Step 2: Write the failing test**

```ts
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
```

- [ ] **Step 3: Run test to verify it fails**

Run: `bun run test:unit -- --run src/lib/fonts/metrics.spec.ts`

Expected: FAIL

- [ ] **Step 4: Write implementation**

```ts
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
```

- [ ] **Step 5: Run tests**

Run: `bun run test:unit -- --run src/lib/fonts/metrics.spec.ts`

Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add package.json bun.lock src/lib/fonts/metrics.ts src/lib/fonts/metrics.spec.ts
git commit -m "feat: resolve x-height from OS/2 or glyph x"
```

---

### Task 4: Font catalog (Fontsource snapshot)

**Files:**
- Create: `scripts/fetch-font-catalog.ts`
- Create: `src/lib/fonts/google-fonts-families.json`
- Create: `src/lib/fonts/catalog.ts`
- Test: `src/lib/fonts/catalog.spec.ts`

**Interfaces:**
- Produces: `filterFamilies(entries, query): FontEntry[]`, `findByFamily(entries, family): FontEntry | undefined`

- [ ] **Step 1: Write catalog helper tests**

```ts
// src/lib/fonts/catalog.spec.ts
import { describe, it, expect } from 'vitest';
import { filterFamilies, findByFamily } from './catalog';
import type { FontEntry } from './types';

const sample: FontEntry[] = [
	{ family: 'Inter', id: 'inter' },
	{ family: 'Roboto', id: 'roboto' },
	{ family: 'Open Sans', id: 'open-sans' }
];

describe('filterFamilies', () => {
	it('filters case-insensitively by substring', () => {
		expect(filterFamilies(sample, 'rob')).toEqual([{ family: 'Roboto', id: 'roboto' }]);
	});

	it('returns first 50 when query empty', () => {
		expect(filterFamilies(sample, '').length).toBe(3);
	});
});

describe('findByFamily', () => {
	it('finds exact family name', () => {
		expect(findByFamily(sample, 'Open Sans')?.id).toBe('open-sans');
	});
});
```

- [ ] **Step 2: Implement catalog.ts**

```ts
// src/lib/fonts/catalog.ts
import type { FontEntry } from './types';

const EMPTY_QUERY_LIMIT = 50;

export function filterFamilies(entries: FontEntry[], query: string): FontEntry[] {
	const q = query.trim().toLowerCase();
	if (!q) return entries.slice(0, EMPTY_QUERY_LIMIT);
	return entries.filter((e) => e.family.toLowerCase().includes(q)).slice(0, EMPTY_QUERY_LIMIT);
}

export function findByFamily(entries: FontEntry[], family: string): FontEntry | undefined {
	return entries.find((e) => e.family === family);
}
```

- [ ] **Step 3: Add fetch script and generate JSON**

```ts
// scripts/fetch-font-catalog.ts
/** One-shot: bun scripts/fetch-font-catalog.ts → src/lib/fonts/google-fonts-families.json */
type FontsourceItem = { id: string; family: string };

const res = await fetch('https://api.fontsource.org/v1/fonts');
if (!res.ok) throw new Error(`Fontsource API ${res.status}`);
const data = (await res.json()) as FontsourceItem[];

const entries = data
	.map((f) => ({ family: f.family, id: f.id }))
	.sort((a, b) => a.family.localeCompare(b.family));

const out = 'src/lib/fonts/google-fonts-families.json';
await Bun.write(out, JSON.stringify(entries, null, 2) + '\n');
console.log(`Wrote ${entries.length} families to ${out}`);
```

Run: `bun scripts/fetch-font-catalog.ts`

Expected: `src/lib/fonts/google-fonts-families.json` created with Inter/Roboto present.

- [ ] **Step 4: Run unit tests**

Run: `bun run test:unit -- --run src/lib/fonts/catalog.spec.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add scripts/fetch-font-catalog.ts src/lib/fonts/google-fonts-families.json src/lib/fonts/catalog.ts src/lib/fonts/catalog.spec.ts
git commit -m "feat: add Google/Fontsource family catalog"
```

---

### Task 5: Font loader (CSS + TTF + metrics cache)

**Files:**
- Create: `src/lib/fonts/loader.ts`

**Interfaces:**
- Consumes: `parseFontBuffer`, Fontsource id
- Produces: `ensureGoogleCss(family)`, `loadMetrics(fontId): Promise<MetricsOk>` (retry once on network/parse failure)

- [ ] **Step 1: Implement loader**

```ts
// src/lib/fonts/loader.ts
import { parseFontBuffer } from './metrics';
import type { MetricsOk } from './types';

const cssLoaded = new Set<string>();
const metricsCache = new Map<string, Promise<MetricsOk>>();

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
	return parseFontBuffer(buffer);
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
}
```

- [ ] **Step 2: Smoke-check TTF URL manually (optional but recommended)**

Run:

```bash
curl -sI "https://cdn.jsdelivr.net/fontsource/fonts/inter@latest/latin-400-normal.ttf" | head -5
```

Expected: `HTTP/2 200` (or 302 then 200). If 404 for some fonts, document fallback in a follow-up — for v1 Inter/Roboto must work.

- [ ] **Step 3: Commit**

```bash
git add src/lib/fonts/loader.ts
git commit -m "feat: load Google CSS and Fontsource TTF metrics"
```

---

### Task 6: Comparison state (runes)

**Files:**
- Create: `src/lib/fonts/comparison.svelte.ts`

**Interfaces:**
- Consumes: `DEFAULT_SNAPSHOT`, `parseComparisonSearch`, `toComparisonSearch`, `matchSize`, `formatPx`, `loadMetrics`, `ensureGoogleCss`
- Produces: `createComparison()` factory returning reactive state + actions

- [ ] **Step 1: Implement comparison.svelte.ts**

```ts
// src/lib/fonts/comparison.svelte.ts
import { DEFAULT_SNAPSHOT, parseComparisonSearch, toComparisonSearch } from './url-state';
import { matchSize, formatPx } from './size-matcher';
import { ensureGoogleCss, loadMetrics } from './loader';
import type { ComparisonColumn, MetricsState, MetricsOk } from './types';

const MAX_COLUMNS = 6;

function newId(): string {
	return crypto.randomUUID();
}

export function createComparison(initialSearch = '') {
	const snap = parseComparisonSearch(initialSearch);

	let columns = $state<ComparisonColumn[]>(
		snap.columns.map((c) => ({ id: newId(), family: c.family, fontId: c.fontId }))
	);
	let baseId = $state(columns[snap.baseIndex]?.id ?? columns[0]!.id);
	let previewText = $state(snap.previewText);
	let ladderSizes = $state(snap.ladderSizes);
	let inlineStep = $state(snap.inlineStep);
	let metricsByFontId = $state<Record<string, MetricsState>>({});

	const baseColumn = $derived(columns.find((c) => c.id === baseId) ?? columns[0]!);
	const baseMetrics = $derived(metricsByFontId[baseColumn.fontId]);

	function matchedSizeFor(fontId: string, baseSize: number): number | null {
		const base = metricsByFontId[baseColumn.fontId];
		const target = metricsByFontId[fontId];
		if (base?.status !== 'ok' || target?.status !== 'ok') return null;
		if (fontId === baseColumn.fontId) return baseSize;
		return matchSize(baseSize, base.ratio, target.ratio);
	}

	function formatMatched(fontId: string, baseSize: number): string | null {
		const n = matchedSizeFor(fontId, baseSize);
		return n == null ? null : formatPx(n);
	}

	async function ensureColumnMetrics(col: ComparisonColumn) {
		ensureGoogleCss(col.family);
		const current = metricsByFontId[col.fontId];
		if (current?.status === 'ok' || current?.status === 'loading') return;
		metricsByFontId = { ...metricsByFontId, [col.fontId]: { status: 'loading' } };
		try {
			const ok: MetricsOk = await loadMetrics(col.fontId);
			metricsByFontId = { ...metricsByFontId, [col.fontId]: ok };
		} catch (e) {
			metricsByFontId = {
				...metricsByFontId,
				[col.fontId]: {
					status: 'error',
					message: e instanceof Error ? e.message : 'Failed to load metrics'
				}
			};
		}
	}

	async function ensureAllMetrics() {
		await Promise.all(columns.map((c) => ensureColumnMetrics(c)));
	}

	function setBase(id: string) {
		if (columns.some((c) => c.id === id)) baseId = id;
	}

	function addColumn() {
		if (columns.length >= MAX_COLUMNS) return;
		columns = [...columns, { id: newId(), family: 'Open Sans', fontId: 'open-sans' }];
	}

	function removeColumn(id: string) {
		if (columns.length <= 2) return;
		const next = columns.filter((c) => c.id !== id);
		columns = next;
		if (!next.some((c) => c.id === baseId)) baseId = next[0]!.id;
	}

	function updateColumnFont(id: string, family: string, fontId: string) {
		columns = columns.map((c) => (c.id === id ? { ...c, family, fontId } : c));
	}

	function toSearch(): string {
		const baseIndex = Math.max(
			0,
			columns.findIndex((c) => c.id === baseId)
		);
		return toComparisonSearch({
			columns: columns.map(({ family, fontId }) => ({ family, fontId })),
			baseIndex,
			previewText,
			ladderSizes,
			inlineStep
		});
	}

	return {
		get columns() {
			return columns;
		},
		get baseId() {
			return baseId;
		},
		get previewText() {
			return previewText;
		},
		set previewText(v: string) {
			previewText = v;
		},
		get ladderSizes() {
			return ladderSizes;
		},
		get inlineStep() {
			return inlineStep;
		},
		get metricsByFontId() {
			return metricsByFontId;
		},
		get baseMetrics() {
			return baseMetrics;
		},
		get canAdd() {
			return columns.length < MAX_COLUMNS;
		},
		matchedSizeFor,
		formatMatched,
		setBase,
		addColumn,
		removeColumn,
		updateColumnFont,
		ensureAllMetrics,
		ensureColumnMetrics,
		toSearch,
		MAX_COLUMNS
	};
}
```

If runes-in-`.svelte.ts` factory hits a tooling issue, convert to a class with `$state` fields per Svelte 5 docs — keep the same public API.

- [ ] **Step 2: Commit**

```bash
git add src/lib/fonts/comparison.svelte.ts
git commit -m "feat: add reactive comparison state"
```

---

### Task 7: Add shadcn-svelte UI primitives

**Files:**
- Create under `$lib/shadcn/components/ui/` via CLI: `button`, `input`, `badge`, `command`, `popover` (combobox pattern)

- [ ] **Step 1: Add components with -y**

```bash
bun x shadcn-svelte@latest add button input badge command popover -y
```

If the CLI rejects multiple names, add them one at a time with `-y`.

- [ ] **Step 2: Verify imports resolve**

Confirm paths like `$lib/shadcn/components/ui/button/index.js` exist (match whatever the CLI generated).

- [ ] **Step 3: Commit**

```bash
git add src/lib/shadcn components.json
git commit -m "chore: add shadcn button input badge command popover"
```

---

### Task 8: UI components + main page

**Files:**
- Create: `src/lib/components/FontFamilyCombobox.svelte`
- Create: `src/lib/components/ComparisonToolbar.svelte`
- Create: `src/lib/components/SizeLadder.svelte`
- Create: `src/lib/components/InlineCompare.svelte`
- Create: `src/routes/+page.ts`
- Modify: `src/routes/+page.svelte`
- Modify: `vite.config.ts` — set `adapter({ fallback: 'index.html' })` if not already

**Interfaces:**
- Consumes: `createComparison`, catalog JSON, shadcn components

- [ ] **Step 1: Enable static SPA fallback**

In `vite.config.ts`, change adapter to:

```ts
adapter: adapter({ fallback: 'index.html' })
```

- [ ] **Step 2: Create `src/routes/+page.ts`**

```ts
export const ssr = false;
export const prerender = true;
```

- [ ] **Step 3: Build FontFamilyCombobox**

Use shadcn Command + Popover combobox pattern: props `entries`, `value` (family), `onSelect(entry: FontEntry)`. Filter via `filterFamilies`. Show family name; on select call `onSelect`.

- [ ] **Step 4: Build ComparisonToolbar**

Props: `previewText`, `onPreviewTextChange`, `canAdd`, `onAdd`, `baseFamily` label. Use shadcn `Input` + `Button`.

- [ ] **Step 5: Build SizeLadder**

Props: `columns`, `baseId`, `ladderSizes`, `previewText`, `formatMatched`, `matchedSizeFor`, `metricsByFontId`.

Layout: for each ladder size, a row with size label + one cell per column:

```svelte
<p style="font-family: '{col.family}', sans-serif; font-size: {formatMatched(col.fontId, size) ?? 'inherit'}; font-weight: 400;">
  {previewText}
</p>
<span class="text-muted-foreground text-xs">{formatMatched(col.fontId, size) ?? '—'}</span>
```

If `baseMetrics.status === 'error'`, show “base metrics unavailable” instead of inventing sizes.

- [ ] **Step 6: Build InlineCompare**

One paragraph; for each column a `<span>` with that font + matched size at `inlineStep`. Separate spans with a thin space or `/` only if needed for readability — prefer continuous text repeating or splitting words is OK; simplest: each span renders the full `previewText` separated by ` · `.

- [ ] **Step 7: Wire `+page.svelte`**

```svelte
<script lang="ts">
	import { onMount } from 'svelte';
	import { createComparison } from '$lib/fonts/comparison.svelte';
	import type { FontEntry } from '$lib/fonts/types';
	import catalogJson from '$lib/fonts/google-fonts-families.json';
	// … import components

	const catalog = catalogJson as FontEntry[];
	const comparison = createComparison(
		typeof window !== 'undefined' ? window.location.search : ''
	);

	onMount(() => {
		void comparison.ensureAllMetrics();
	});

	// Debounced URL sync — depend on fields that affect toSearch()
	let urlTimer: ReturnType<typeof setTimeout> | undefined;
	$effect(() => {
		const search = comparison.toSearch();
		comparison.columns;
		comparison.baseId;
		comparison.previewText;
		clearTimeout(urlTimer);
		urlTimer = setTimeout(() => {
			if (typeof history !== 'undefined') history.replaceState(null, '', search);
		}, 150);
	});

	$effect(() => {
		for (const col of comparison.columns) {
			void comparison.ensureColumnMetrics(col);
		}
	});
</script>
```

Column headers: combobox + Badge “Base” + Button “Set as base” + Remove (disabled when `columns.length === 2`).

- [ ] **Step 8: Run svelte-check and unit tests**

```bash
bun run check
bun run test:unit -- --run src/lib/fonts/
```

Expected: check clean (or only pre-existing demo noise); font unit tests PASS.

- [ ] **Step 9: Run autofixer on new `.svelte` files** via Svelte MCP `svelte-autofixer` until clean.

- [ ] **Step 10: Manual verify**

```bash
bun run dev
```

1. Open `/` — Inter + Roboto ladder shows sizes  
2. Change preview text — all cells update  
3. Set Roboto as base — Inter sizes recalculate  
4. Add a third font via search — new column appears  
5. Copy URL, open in new tab — same state  

- [ ] **Step 11: Commit**

```bash
git add src/lib/components src/routes/+page.svelte src/routes/+page.ts vite.config.ts
git commit -m "feat: build x-height comparison UI"
```

---

### Task 9: Cleanup demo cruft (optional but recommended)

**Files:**
- Remove or leave: `src/routes/demo/**`, `src/lib/vitest-examples/**` — only remove if they confuse the app; do not spend time rewriting demos.

- [ ] **Step 1: If demo route is linked from nowhere, leave it; ensure `/` is the product page**

- [ ] **Step 2: Final commit if anything removed**

```bash
git commit -m "chore: tidy scaffold demos away from main route"
```

---

## Spec coverage checklist

| Spec requirement | Task |
| --- | --- |
| Matched px sizes (primary) | 1, 6, 8 |
| Visual ladder + inline spans | 8 |
| Any column as base | 6, 8 |
| Fixed size ladder 12–48 | 2, 6, 8 |
| Google Fonts searchable dropdown | 4, 7, 8 |
| Regular only | 5 (wght@400 / latin-400-normal) |
| URL share state | 2, 6, 8 |
| OS/2 then glyph `x` | 3 |
| Client-only / no backend metrics | 5 |
| shadcn-svelte | 7 (scaffold already done) |
| Soft cap 6 columns | 6 |
| Unit tests for matcher, URL, metrics | 1–3 |
| Local file upload | out of scope |
| E2E | out of scope |

---

## Execution handoff

Plan complete and saved to `docs/superpowers/plans/2026-07-17-fonts-x-height-compare.md`. Two execution options:

**1. Subagent-Driven (recommended)** — dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** — execute tasks in this session using executing-plans, batch with checkpoints

Which approach?
