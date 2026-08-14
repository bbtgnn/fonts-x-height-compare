# Font Runtime Deepening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the split metrics/Font caches with one deep **font-runtime** module that loads a font once and returns `{ metrics, draw }` so matching and canvas share one **seam**.

**Architecture:** `loadFont(fontId)` fetches the TTF, parses opentype.js **once**, extracts `MetricsOk` and an `InlineDrawFont` adapter, and caches the pair. `createComparison` is the only production caller of `loadFont`; it exposes `drawFontFor(fontId)` to the Inline UI. `InlineCanvasRow` stops importing `loader` / `getCachedFont`.

**Tech Stack:** TypeScript, Vitest, opentype.js, Svelte 5, bun

## Global Constraints

- Package manager: bun (`bun run test:unit -- --run`, not npm)
- Do not invent ports & adapters; inject `fetch` only (local-substitutable)
- Keep `ensureGoogleCss` behavior unchanged (DOM no-op when `document` undefined)
- Preserve existing metrics policy in `metrics.ts` (OS/2 + glyph disagreement heuristic, cap fallback to `H`)
- Single `opentype.parse` per successful load (delete the double-parse)
- No new dependencies
- Domain term **Font runtime**: add to `CONTEXT.md` when the module lands
- After any `.svelte` edit: run Svelte MCP `svelte-autofixer` until clean

---

## File structure

| File | Responsibility |
| --- | --- |
| `src/lib/fonts/font-runtime.ts` | Deep module: fetch, single parse, pair cache, CSS ensure |
| `src/lib/fonts/font-runtime.spec.ts` | Tests through `loadFont` / `getCachedDrawFont` / `clearFontRuntimeForTests` |
| `src/lib/fonts/metrics.ts` | Add `extractMetricsFromFont`; `parseFontBuffer` delegates (one parse for buffer helpers) |
| `src/lib/fonts/loader.ts` | **Delete** after callers migrate (or re-export shims only if something external breaks — prefer delete) |
| `src/lib/fonts/comparison.svelte.ts` | Call `loadFont`; store draw map; expose `drawFontFor` |
| `src/lib/components/InlineCanvasRow.svelte` | Use `drawFontFor` prop; remove loader / opentype-draw imports |
| `src/lib/components/InlineCompare.svelte` | Pass `drawFontFor` through |
| `src/lib/components/PreviewTabs.svelte` | Pass `drawFontFor` through |
| `src/routes/+page.svelte` | Pass `drawFontFor` if wired there |
| `CONTEXT.md` | Glossary: Font runtime |

---

### Task 1: Extract metrics from an already-parsed font

**Files:**
- Modify: `src/lib/fonts/metrics.ts`
- Modify: `src/lib/fonts/metrics.spec.ts` (add one test; keep existing)
- Test: `src/lib/fonts/metrics.spec.ts`

**Interfaces:**
- Consumes: existing `OpentypeFontLike`, `resolveXHeightRatio`, `resolveTypoCapRatios`
- Produces: `extractMetricsFromFont(font: OpentypeFontLike): MetricsOk`

- [ ] **Step 1: Write the failing test**

Add to `metrics.spec.ts`:

```ts
import { extractMetricsFromFont } from './metrics';

it('extractMetricsFromFont returns ok metrics without re-parsing', () => {
	const font = {
		unitsPerEm: 1000,
		tables: { os2: { sxHeight: 500, sTypoAscender: 800, sTypoDescender: -200, sCapHeight: 700 } },
		charToGlyph: () => ({ getBoundingBox: () => ({ y1: 0, y2: 500 }) })
	};
	const m = extractMetricsFromFont(font);
	expect(m).toEqual({
		status: 'ok',
		ratio: 0.5,
		source: 'os2',
		ascenderRatio: 0.8,
		descenderRatio: -0.2,
		capHeightRatio: 0.7
	});
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun run test:unit -- --run src/lib/fonts/metrics.spec.ts`

Expected: FAIL — `extractMetricsFromFont` is not exported

- [ ] **Step 3: Write minimal implementation**

In `metrics.ts`, add and refactor:

```ts
export function extractMetricsFromFont(font: OpentypeFontLike): MetricsOk {
	const { ratio, source } = resolveXHeightRatio(font);
	const typo = resolveTypoCapRatios(font);
	return { status: 'ok', ratio, source, ...typo };
}

export function parseFontBuffer(buffer: ArrayBuffer): MetricsOk {
	const font = opentype.parse(buffer);
	return extractMetricsFromFont(font as unknown as OpentypeFontLike);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `bun run test:unit -- --run src/lib/fonts/metrics.spec.ts`

Expected: PASS (all metrics tests)

- [ ] **Step 5: Commit**

```bash
git add src/lib/fonts/metrics.ts src/lib/fonts/metrics.spec.ts
git commit -m "$(cat <<'EOF'
refactor: extract metrics from parsed font without second parse

EOF
)"
```

---

### Task 2: Font-runtime module (load once → metrics + draw)

**Files:**
- Create: `src/lib/fonts/font-runtime.ts`
- Create: `src/lib/fonts/font-runtime.spec.ts`
- Create: `CONTEXT.md` (glossary stub if missing)

**Interfaces:**
- Consumes: `extractMetricsFromFont`, `opentypeFontToInlineDraw`, `InlineDrawFont`, `MetricsOk`
- Produces:

```ts
export type LoadedFont = {
	metrics: MetricsOk;
	draw: InlineDrawFont;
};

export type FontRuntimeDeps = {
	fetch: typeof fetch;
	parseBuffer: (buffer: ArrayBuffer) => OpenTypeDrawSource & import('./metrics').OpentypeFontLike;
};

export function loadFont(fontId: string, deps?: Partial<FontRuntimeDeps>): Promise<LoadedFont>;
export function getCachedDrawFont(fontId: string): InlineDrawFont | undefined;
export function clearFontRuntimeForTests(): void;
export function ensureGoogleCss(family: string): void; // move from loader unchanged
```

Default `parseBuffer` = `(buf) => opentype.parse(buf)` cast appropriately. Default `fetch` = global `fetch`.

- [ ] **Step 1: Write the failing tests**

Create `font-runtime.spec.ts`:

```ts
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
		await expect(loadFont('missing', { fetch: fetchImpl, parseBuffer: () => fakeParsedFont() })).rejects.toThrow();
		// Second call should attempt fetch again (not stuck on rejected promise)
		await expect(loadFont('missing', { fetch: fetchImpl, parseBuffer: () => fakeParsedFont() })).rejects.toThrow();
		expect(fetchImpl).toHaveBeenCalledTimes(4); // 2 attempts × 2 loadFont calls
	});
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun run test:unit -- --run src/lib/fonts/font-runtime.spec.ts`

Expected: FAIL — module not found

- [ ] **Step 3: Write minimal implementation**

Create `src/lib/fonts/font-runtime.ts`:

```ts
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
```

Create `CONTEXT.md` at repo root if missing:

```md
# Domain glossary

| Term | Meaning |
| --- | --- |
| Font runtime | Module that loads a font binary once and yields metrics + an InlineDrawFont for canvas proof |
| Ratio | x-height / unitsPerEm |
| Matched size | baseSize × baseRatio / targetRatio when correction is on |
| Correction | Session toggle that enables/disables size matching |
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `bun run test:unit -- --run src/lib/fonts/font-runtime.spec.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/fonts/font-runtime.ts src/lib/fonts/font-runtime.spec.ts CONTEXT.md
git commit -m "$(cat <<'EOF'
feat: add font-runtime module with single-parse loadFont

EOF
)"
```

---

### Task 3: Wire createComparison to font-runtime

**Files:**
- Modify: `src/lib/fonts/comparison.svelte.ts`
- Create: `src/lib/fonts/comparison.spec.ts` (behavioral tests for draw exposure + metrics load via injected runtime — if Svelte rune module is hard to unit-test in isolation, test a thin extracted helper instead; prefer testing through `createComparison` with mocked `loadFont` by accepting optional `loadFont` dep)

**Interfaces:**
- Consumes: `loadFont`, `ensureGoogleCss` from `./font-runtime`
- Produces on `createComparison` return: `drawFontFor(fontId: string): InlineDrawFont | null` plus existing metrics API

Preferred shape for testability — add optional deps:

```ts
export type ComparisonDeps = {
	loadFont: typeof loadFont;
	ensureGoogleCss: typeof ensureGoogleCss;
};

export function createComparison(initialSearch = '', deps?: Partial<ComparisonDeps>)
```

- [ ] **Step 1: Write the failing test**

Create `comparison.spec.ts` using Vitest. Because `comparison.svelte.ts` uses runes, run under the project's existing vitest/svelte setup (same as other unit tests). If `createComparison` cannot be imported in node vitest, use `// @vitest-environment client` or the browser project config already used by the repo — match how other `.svelte.ts` would be tested; if none exists, extract the metrics-ensure logic into a pure helper tested here and keep the rune file thin.

Minimal behavioral assertion (adjust import path to what works):

```ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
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
		const cmp = createComparison('?cols=Inter:inter&base=0', {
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
```

If the search string format differs, read `url-state.ts` / defaults and use a valid `initialSearch` (or empty string and mutate `updateColumnFont`).

- [ ] **Step 2: Run test to verify it fails**

Run: `bun run test:unit -- --run src/lib/fonts/comparison.spec.ts`

Expected: FAIL — `drawFontFor` missing or still imports loader

- [ ] **Step 3: Write minimal implementation**

In `comparison.svelte.ts`:

1. Replace `import { ensureGoogleCss, loadMetrics } from './loader'` with font-runtime + deps.
2. Add `let drawByFontId = $state<Record<string, InlineDrawFont>>({})`.
3. In `ensureColumnMetrics`, call `await deps.loadFont(col.fontId)` (defaulting to real `loadFont`), set metrics from `loaded.metrics`, set `drawByFontId = { ...drawByFontId, [col.fontId]: loaded.draw }`.
4. Add `drawFontFor(fontId: string) { return drawByFontId[fontId] ?? null; }` to the return object.
5. Do **not** import `getCachedDrawFont` in UI later — comparison owns the map.

- [ ] **Step 4: Run tests**

Run: `bun run test:unit -- --run src/lib/fonts/comparison.spec.ts src/lib/fonts/font-runtime.spec.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/fonts/comparison.svelte.ts src/lib/fonts/comparison.spec.ts
git commit -m "$(cat <<'EOF'
feat: comparison loads fonts via font-runtime and exposes drawFontFor

EOF
)"
```

---

### Task 4: Inline UI uses drawFontFor (close the leak)

**Files:**
- Modify: `src/lib/components/InlineCanvasRow.svelte`
- Modify: `src/lib/components/InlineCompare.svelte`
- Modify: `src/lib/components/PreviewTabs.svelte`
- Modify: `src/routes/+page.svelte` (pass `drawFontFor` if props are wired from page)

**Interfaces:**
- Consumes: `drawFontFor: (fontId: string) => InlineDrawFont | null` from comparison
- Produces: InlineCanvasRow no longer imports `$lib/fonts/loader` or `opentype-draw`

- [ ] **Step 1: Update InlineCanvasRow**

Replace loader/opentype-draw usage with:

```svelte
<script lang="ts">
	import {
		computeRowLayout,
		drawInlineRow,
		sizeCanvasForDpr,
		type InlineDrawFont
	} from '$lib/fonts/inline-canvas';
	import type { ComparisonColumn, MetricsOk, MetricsState } from '$lib/fonts/types';

	let {
		baseSize,
		columns,
		previewText,
		formatMatched,
		matchedSizeFor,
		baseMetrics,
		baseFontId,
		metricsByFontId,
		drawFontFor
	}: {
		baseSize: number;
		columns: ComparisonColumn[];
		previewText: string;
		formatMatched: (fontId: string, baseSize: number) => string | null;
		matchedSizeFor: (fontId: string, baseSize: number) => number | null;
		baseMetrics: MetricsOk;
		baseFontId: string;
		metricsByFontId: Record<string, MetricsState>;
		drawFontFor: (fontId: string) => InlineDrawFont | null;
	} = $props();

	let canvas: HTMLCanvasElement | undefined = $state();

	$effect(() => {
		if (!canvas) return;
		const baseFont = drawFontFor(baseFontId);
		if (!baseFont) return;

		const ready = columns.flatMap((col) => {
			const metrics = metricsByFontId[col.fontId];
			const fontSize = matchedSizeFor(col.fontId, baseSize);
			const drawFont = drawFontFor(col.fontId);
			if (metrics?.status !== 'ok' || fontSize == null || !drawFont) return [];
			return [{ fontId: col.fontId, fontSize, font: drawFont }];
		});

		const input = {
			previewText,
			baseSize,
			baseMetrics,
			baseFont,
			columns: ready,
			paddingX: 8,
			paddingY: 8,
			separator: ' · '
		};
		const layout = computeRowLayout(input);
		sizeCanvasForDpr(canvas, layout.width, layout.height, window.devicePixelRatio || 1);
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		ctx.clearRect(0, 0, layout.width, layout.height);
		drawInlineRow(ctx, layout, input, {
			guide: 'rgba(0,0,0,0.25)',
			text: '#111',
			separator: 'rgba(0,0,0,0.45)'
		});
	});
</script>
```

(Keep the existing markup block unchanged.)

- [ ] **Step 2: Thread prop through InlineCompare → PreviewTabs → +page**

Add `drawFontFor={cmp.drawFontFor}` (or equivalent) at each layer that already passes `matchedSizeFor` / `metricsByFontId`.

- [ ] **Step 3: Run Svelte autofixer**

Use Svelte MCP `svelte-autofixer` on each edited `.svelte` file until no issues remain.

- [ ] **Step 4: Typecheck + unit tests**

Run:

```bash
bun run check
bun run test:unit -- --run src/lib/fonts/
```

Expected: no errors; all font unit tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/components/InlineCanvasRow.svelte src/lib/components/InlineCompare.svelte src/lib/components/PreviewTabs.svelte src/routes/+page.svelte
git commit -m "$(cat <<'EOF'
refactor: Inline canvas uses drawFontFor instead of loader cache

EOF
)"
```

---

### Task 5: Delete loader.ts and verify nothing imports it

**Files:**
- Delete: `src/lib/fonts/loader.ts`
- Grep: confirm zero references to `loader`, `loadMetrics`, `getCachedFont`, `clearMetricsCacheForTests`

- [ ] **Step 1: Grep and remove leftovers**

```bash
rg "loader|loadMetrics|getCachedFont|clearMetricsCacheForTests" src
```

Fix any remaining imports to use `font-runtime`.

- [ ] **Step 2: Delete loader.ts**

```bash
rm src/lib/fonts/loader.ts
```

- [ ] **Step 3: Full unit test + check**

```bash
bun run check
bun run test:unit -- --run
```

Expected: PASS (ignore demo e2e)

- [ ] **Step 4: Commit**

```bash
git add -u src/lib/fonts/loader.ts
git add -u src
git commit -m "$(cat <<'EOF'
chore: remove shallow loader module after font-runtime migration

EOF
)"
```

---

## Self-review checklist

1. **Spec coverage:** Single parse ✓ · pair cache ✓ · UI no longer hits Font cache ✓ · comparison owns draw exposure ✓ · injectable fetch ✓ · CONTEXT.md term ✓
2. **Placeholders:** None — code and commands are concrete
3. **Type consistency:** `LoadedFont`, `drawFontFor`, `extractMetricsFromFont`, `clearFontRuntimeForTests` named consistently across tasks
