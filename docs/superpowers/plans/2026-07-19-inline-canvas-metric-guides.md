# Inline canvas metric guides Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Default the preview to Inline and render each inline ladder row on a canvas with opentype.js glyph paths plus five base-font metric guides (baseline, x-height, cap height, ascender, descender).

**Architecture:** Extend OS/2 metric parsing (keep x-height matching); cache parsed `opentype.Font` in the loader; add a pure `inline-canvas` draw helper; rewrite `InlineCompare` to one HiDPI canvas per ladder size driven by `$effect`. Glyph fallbacks for asc/desc/cap are implemented and unit-tested but not called from the live parse path.

**Tech Stack:** SvelteKit (SSR off) + Svelte 5 runes + opentype.js + vitest (server project) + Tailwind/shadcn UI shell.

## Global Constraints

- Package manager: **bun**
- Spec: `docs/superpowers/specs/2026-07-19-inline-canvas-metric-guides-design.md`
- Svelte 5 **runes** only; use `$effect` for canvas redraw (official pattern for canvas)
- Guides: **base font only**, Inline **only**, **always on**, **no labels**, **same muted color**
- Metric source for asc/desc/cap: **OS/2 only**; glyph helpers exist but **must not** be called from `parseFontBuffer` / live path
- Size matching still uses x-height `ratio` only (`matchSize` unchanged)
- Regular weight only; separator between fonts is ` · ` drawn with the **base** font
- Failed non-base columns: omit span and adjacent separator; readout shows `—`
- Branch: continue on `feat/fonts-x-height-compare`
- Tests: `bun run test:unit -- --run --project server`

---

## File structure

| Path | Responsibility |
| --- | --- |
| `src/lib/fonts/types.ts` | Extend `MetricsOk` with ascender/descender/cap ratios |
| `src/lib/fonts/metrics.ts` | OS/2 typo/cap extraction; unused glyph-fallback helpers |
| `src/lib/fonts/metrics.spec.ts` | Unit tests for OS/2 path + unused fallbacks |
| `src/lib/fonts/loader.ts` | Cache `opentype.Font`; expose `getCachedFont` |
| `src/lib/fonts/inline-canvas.ts` | Pure layout + draw for one ladder row |
| `src/lib/fonts/inline-canvas.spec.ts` | Layout math tests (guide Ys, width) |
| `src/lib/components/InlineCompare.svelte` | Canvas per ladder size + size readouts |
| `src/lib/components/PreviewTabs.svelte` | Default tab `inline`; pass fonts/metrics into InlineCompare |
| `src/routes/+page.svelte` | No structural change unless props need threading (prefer keep PreviewTabs as boundary) |

---

### Task 1: Extend MetricsOk + OS/2 typo/cap ratios

**Files:**
- Modify: `src/lib/fonts/types.ts`
- Modify: `src/lib/fonts/metrics.ts`
- Modify: `src/lib/fonts/metrics.spec.ts`

**Interfaces:**
- Produces:
  - `MetricsOk` gains `ascenderRatio: number`, `descenderRatio: number`, `capHeightRatio: number` (keep `ratio`, `source`)
  - `resolveTypoCapRatios(font: OpentypeFontLike): { ascenderRatio, descenderRatio, capHeightRatio }` — throws if any OS/2 field missing/zero
  - `parseFontBuffer(buffer): MetricsOk` — calls x-height resolver + typo/cap resolver; does **not** call glyph fallbacks for typo/cap

- [ ] **Step 1: Write failing tests for typo/cap OS/2 extraction**

Append to `metrics.spec.ts` (keep existing `resolveXHeightRatio` tests; extend `mockFont`):

```ts
import { resolveXHeightRatio, resolveTypoCapRatios } from './metrics';

function mockFont(opts: {
	unitsPerEm: number;
	sxHeight?: number;
	xGlyphHeight?: number | null;
	sTypoAscender?: number;
	sTypoDescender?: number;
	sCapHeight?: number;
}) {
	const os2: Record<string, number> = {};
	if (opts.sxHeight !== undefined) os2.sxHeight = opts.sxHeight;
	if (opts.sTypoAscender !== undefined) os2.sTypoAscender = opts.sTypoAscender;
	if (opts.sTypoDescender !== undefined) os2.sTypoDescender = opts.sTypoDescender;
	if (opts.sCapHeight !== undefined) os2.sCapHeight = opts.sCapHeight;
	return {
		unitsPerEm: opts.unitsPerEm,
		tables: { os2: Object.keys(os2).length ? os2 : undefined },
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

describe('resolveTypoCapRatios', () => {
	it('reads OS/2 typo ascender, descender, and cap height', () => {
		const result = resolveTypoCapRatios(
			mockFont({
				unitsPerEm: 1000,
				sTypoAscender: 800,
				sTypoDescender: -200,
				sCapHeight: 700
			})
		);
		expect(result).toEqual({
			ascenderRatio: 0.8,
			descenderRatio: -0.2,
			capHeightRatio: 0.7
		});
	});

	it('throws when sCapHeight is missing', () => {
		expect(() =>
			resolveTypoCapRatios(
				mockFont({
					unitsPerEm: 1000,
					sTypoAscender: 800,
					sTypoDescender: -200
				})
			)
		).toThrow(/cap|unavailable/i);
	});

	it('throws when sTypoAscender is zero', () => {
		expect(() =>
			resolveTypoCapRatios(
				mockFont({
					unitsPerEm: 1000,
					sTypoAscender: 0,
					sTypoDescender: -200,
					sCapHeight: 700
				})
			)
		).toThrow(/ascender|unavailable/i);
	});

	it('throws when sTypoDescender is zero', () => {
		expect(() =>
			resolveTypoCapRatios(
				mockFont({
					unitsPerEm: 1000,
					sTypoAscender: 800,
					sTypoDescender: 0,
					sCapHeight: 700
				})
			)
		).toThrow(/descender|unavailable/i);
	});
});
```

- [ ] **Step 2: Run tests — expect FAIL**

```bash
bun run test:unit -- --run --project server src/lib/fonts/metrics.spec.ts
```

Expected: FAIL — `resolveTypoCapRatios` not exported / not defined.

- [ ] **Step 3: Extend types**

In `types.ts`, change `MetricsOk` to:

```ts
export type MetricsOk = {
	status: 'ok';
	ratio: number;
	source: MetricSource;
	ascenderRatio: number;
	descenderRatio: number;
	capHeightRatio: number;
};
```

- [ ] **Step 4: Implement OS/2 extraction + wire parseFontBuffer**

Update `OpentypeFontLike` and implement in `metrics.ts`:

```ts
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

export function parseFontBuffer(buffer: ArrayBuffer): MetricsOk {
	const font = opentype.parse(buffer);
	const like = font as unknown as OpentypeFontLike;
	const { ratio, source } = resolveXHeightRatio(like);
	const typo = resolveTypoCapRatios(like);
	return { status: 'ok', ratio, source, ...typo };
}
```

Keep existing `resolveXHeightRatio` behavior unchanged.

- [ ] **Step 5: Run tests — expect PASS**

```bash
bun run test:unit -- --run --project server src/lib/fonts/metrics.spec.ts
```

Expected: PASS (all x-height + typo/cap tests).

- [ ] **Step 6: Commit**

```bash
git add src/lib/fonts/types.ts src/lib/fonts/metrics.ts src/lib/fonts/metrics.spec.ts
git commit -m "feat: extract OS/2 ascender, descender, and cap ratios"
```

---

### Task 2: Glyph fallback helpers (unused by live path)

**Files:**
- Modify: `src/lib/fonts/metrics.ts`
- Modify: `src/lib/fonts/metrics.spec.ts`

**Interfaces:**
- Produces (exported, **not** called from `parseFontBuffer`):
  - `measureGlyphHeightRatio(font: OpentypeFontLike, char: string): number` — `(y2 - y1) / unitsPerEm`; throws if height ≤ 0
  - `resolveTypoCapRatiosFromGlyphs(font: OpentypeFontLike): { ascenderRatio, descenderRatio, capHeightRatio }` — cap from `H`; ascender from max of `h`/`d`; descender from min (most negative extent) of `g`/`p`/`y` using bounding box `y1` relative to baseline (opentype y-up: use `y1` of descenders / `y2` of ascenders as in x-height helper)

- [ ] **Step 1: Write failing tests for glyph fallbacks**

```ts
import {
	resolveXHeightRatio,
	resolveTypoCapRatios,
	measureGlyphHeightRatio,
	resolveTypoCapRatiosFromGlyphs
} from './metrics';

// Extend mockFont charToGlyph to support H, h, d, g, p, y via optional map:
// glyphHeights?: Record<string, { y1: number; y2: number }>

describe('glyph typo/cap fallbacks (unused by parse)', () => {
	it('measureGlyphHeightRatio uses bounding box height', () => {
		const font = mockFont({
			unitsPerEm: 1000,
			glyphBoxes: { H: { y1: 0, y2: 700 } }
		});
		expect(measureGlyphHeightRatio(font, 'H')).toBe(0.7);
	});

	it('resolveTypoCapRatiosFromGlyphs uses H / h|d / g|p|y', () => {
		const font = mockFont({
			unitsPerEm: 1000,
			glyphBoxes: {
				H: { y1: 0, y2: 700 },
				h: { y1: 0, y2: 800 },
				d: { y1: 0, y2: 750 },
				g: { y1: -250, y2: 500 },
				p: { y1: -200, y2: 500 },
				y: { y1: -220, y2: 500 }
			}
		});
		expect(resolveTypoCapRatiosFromGlyphs(font)).toEqual({
			ascenderRatio: 0.8,
			descenderRatio: -0.25,
			capHeightRatio: 0.7
		});
	});
});
```

Update `mockFont` so `charToGlyph` reads `glyphBoxes[ch]` when present (and keep `x` / `xGlyphHeight` behavior for existing tests).

- [ ] **Step 2: Run tests — expect FAIL**

```bash
bun run test:unit -- --run --project server src/lib/fonts/metrics.spec.ts
```

Expected: FAIL — helpers not defined.

- [ ] **Step 3: Implement helpers only (do not call from parseFontBuffer)**

```ts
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
```

Verify `parseFontBuffer` still only uses `resolveXHeightRatio` + `resolveTypoCapRatios`.

- [ ] **Step 4: Run tests — expect PASS**

```bash
bun run test:unit -- --run --project server src/lib/fonts/metrics.spec.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/fonts/metrics.ts src/lib/fonts/metrics.spec.ts
git commit -m "feat: add unused glyph fallbacks for typo and cap metrics"
```

---

### Task 3: Cache opentype.Font in the loader

**Files:**
- Modify: `src/lib/fonts/loader.ts`
- Modify: `src/lib/fonts/loader` test if none exists — add `src/lib/fonts/loader.spec.ts` only if you can unit-test without network; otherwise verify via typecheck + manual. Prefer: split parse so cache logic is testable.

**Interfaces:**
- Produces:
  - `getCachedFont(fontId: string): import('opentype.js').Font | undefined`
  - `loadMetrics(fontId: string): Promise<MetricsOk>` — still returns metrics; on success also stores Font in `fontCache`
  - `clearMetricsCacheForTests()` — also clears `fontCache`
- Consumes: `parseFontBuffer` (unchanged return shape from Task 1)

- [ ] **Step 1: Refactor fetch path to parse once and cache Font**

Replace `fetchAndParse` internals in `loader.ts`:

```ts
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

export function clearMetricsCacheForTests(): void {
	metricsCache.clear();
	fontCache.clear();
}
```

Note: `parseFontBuffer` already calls `opentype.parse` once; double-parse is acceptable for clarity. Optional later DRY: export `parseFontRuntime(buffer): { metrics, font }` from metrics — only if you touch this again.

Keep `ensureGoogleCss`, `loadMetrics` retry, and cache-delete-on-reject behavior.

- [ ] **Step 2: Typecheck**

```bash
bun run check
```

Expected: no errors related to MetricsOk shape / loader. Fix any call sites that construct `MetricsOk` literals in tests.

- [ ] **Step 3: Commit**

```bash
git add src/lib/fonts/loader.ts
git commit -m "feat: cache opentype Font for canvas drawing"
```

---

### Task 4: Pure inline-canvas layout + draw helper

**Files:**
- Create: `src/lib/fonts/inline-canvas.ts`
- Create: `src/lib/fonts/inline-canvas.spec.ts`

**Interfaces:**
- Consumes: base `MetricsOk` ratios; Font-like with `getAdvanceWidth` + `draw` (or `getPath` + path fill)
- Produces:
  - `GuideLineId = 'baseline' | 'xHeight' | 'capHeight' | 'ascender' | 'descender'`
  - `computeRowLayout(args): { width, height, baselineY, guides: { id, y }[], segments: { fontId, x, fontSize }[] }`
  - `drawInlineRow(ctx, layout, args): void` — draws guides then glyphs

Layout rules (from spec):

```ts
export type InlineDrawFont = {
	fontId: string;
	getAdvanceWidth: (text: string, fontSize: number) => number;
	draw: (
		ctx: CanvasRenderingContext2D,
		text: string,
		x: number,
		y: number,
		fontSize: number
	) => void;
};

export type InlineRowInput = {
	previewText: string;
	baseSize: number;
	baseMetrics: Pick<
		MetricsOk,
		'ratio' | 'ascenderRatio' | 'descenderRatio' | 'capHeightRatio'
	>;
	/** Columns in order; omit entries without ok metrics/font (caller filters). */
	columns: { fontId: string; fontSize: number; font: InlineDrawFont }[];
	paddingX?: number;
	paddingY?: number;
	separator?: string;
};

export function computeGuideYs(
	baselineY: number,
	baseSize: number,
	m: InlineRowInput['baseMetrics']
): { id: GuideLineId; y: number }[] {
	return [
		{ id: 'baseline', y: baselineY },
		{ id: 'xHeight', y: baselineY - m.ratio * baseSize },
		{ id: 'capHeight', y: baselineY - m.capHeightRatio * baseSize },
		{ id: 'ascender', y: baselineY - m.ascenderRatio * baseSize },
		{ id: 'descender', y: baselineY - m.descenderRatio * baseSize }
	];
}
```

- [ ] **Step 1: Write failing layout tests**

```ts
import { describe, it, expect } from 'vitest';
import { computeGuideYs, computeRowLayout } from './inline-canvas';

describe('computeGuideYs', () => {
	it('places guides from baseline using base ratios', () => {
		const guides = computeGuideYs(100, 100, {
			ratio: 0.5,
			ascenderRatio: 0.8,
			descenderRatio: -0.2,
			capHeightRatio: 0.7
		});
		expect(guides).toEqual([
			{ id: 'baseline', y: 100 },
			{ id: 'xHeight', y: 50 },
			{ id: 'capHeight', y: 30 },
			{ id: 'ascender', y: 20 },
			{ id: 'descender', y: 120 }
		]);
	});
});

describe('computeRowLayout', () => {
	it('sums advances and separator with base font', () => {
		const advance = (t: string, s: number) => t.length * s * 0.5;
		const baseFont = {
			fontId: 'base',
			getAdvanceWidth: advance,
			draw: () => {}
		};
		const layout = computeRowLayout({
			previewText: 'ab',
			baseSize: 100,
			baseFont,
			baseMetrics: {
				ratio: 0.5,
				ascenderRatio: 0.8,
				descenderRatio: -0.2,
				capHeightRatio: 0.7
			},
			columns: [
				{ fontId: 'a', fontSize: 100, font: { fontId: 'a', getAdvanceWidth: advance, draw: () => {} } },
				{ fontId: 'b', fontSize: 100, font: { fontId: 'b', getAdvanceWidth: advance, draw: () => {} } }
			],
			paddingX: 0,
			paddingY: 0,
			separator: ' · '
		});
		// 2 chars * 100 * 0.5 = 100 per column; separator ' · ' length 3 → 150
		expect(layout.width).toBe(100 + 150 + 100);
		expect(layout.height).toBe((0.8 - -0.2) * 100); // 100
		expect(layout.baselineY).toBe(0.8 * 100);
		expect(layout.segments).toHaveLength(2);
		expect(layout.segments[0]!.x).toBe(0);
		expect(layout.segments[1]!.x).toBe(250);
		expect(layout.guides).toHaveLength(5);
	});
});
```

`InlineRowInput` must include `baseFont: InlineDrawFont`.

Width = `paddingX*2 + sum(col.advance(previewText)) + (n-1)*baseFont.advance(separator)`.

Height = `paddingY*2 + (ascenderRatio - descenderRatio) * baseSize`  
`baselineY = paddingY + ascenderRatio * baseSize`

- [ ] **Step 2: Run tests — expect FAIL**

```bash
bun run test:unit -- --run --project server src/lib/fonts/inline-canvas.spec.ts
```

Expected: FAIL — module missing.

- [ ] **Step 3: Implement `inline-canvas.ts`**

Implement `computeGuideYs`, `computeRowLayout`, and `drawInlineRow`:

```ts
export function drawInlineRow(
	ctx: CanvasRenderingContext2D,
	layout: RowLayout,
	input: InlineRowInput,
	colors: { guide: string; text: string; separator: string }
): void {
	ctx.save();
	ctx.strokeStyle = colors.guide;
	ctx.lineWidth = 1;
	for (const g of layout.guides) {
		ctx.beginPath();
		ctx.moveTo(0, g.y);
		ctx.lineTo(layout.width, g.y);
		ctx.stroke();
	}
	const sep = input.separator ?? ' · ';
	input.columns.forEach((col, i) => {
		const seg = layout.segments[i]!;
		ctx.fillStyle = colors.text;
		col.font.draw(ctx, input.previewText, seg.x, layout.baselineY, col.fontSize);
		if (i < input.columns.length - 1) {
			const sepX = seg.x + col.font.getAdvanceWidth(input.previewText, col.fontSize);
			ctx.fillStyle = colors.separator;
			input.baseFont.draw(ctx, sep, sepX, layout.baselineY, input.baseSize);
		}
	});
	ctx.restore();
}
```

Use exact segment x positions from layout (precomputed), not re-derived ad hoc in draw — draw should trust `layout.segments[i].x`.

Also export `sizeCanvasForDpr(canvas, cssWidth, cssHeight, dpr)` that sets `canvas.width/height` and `style.width/height` and scales the context.

- [ ] **Step 4: Run tests — expect PASS**

```bash
bun run test:unit -- --run --project server src/lib/fonts/inline-canvas.spec.ts
```

Expected: PASS with exact width/height/guide assertions.

- [ ] **Step 5: Commit**

```bash
git add src/lib/fonts/inline-canvas.ts src/lib/fonts/inline-canvas.spec.ts
git commit -m "feat: add inline canvas layout and draw helpers"
```

---

### Task 5: Wire InlineCompare canvas UI + default Inline tab

**Files:**
- Modify: `src/lib/components/InlineCompare.svelte`
- Modify: `src/lib/components/PreviewTabs.svelte`

**Interfaces:**
- Consumes from parent:
  - existing props + ability to resolve Font via `getCachedFont(fontId)` imported from `$lib/fonts/loader`
  - `metricsByFontId` (needed to know ok columns and base ratios — pass from PreviewTabs)
  - `baseId` or base column id to pick base font for guides/separator
- Produces: UI only

- [ ] **Step 1: Update PreviewTabs default + props**

```svelte
let tab = $state('inline');
```

Pass into `InlineCompare`:

```svelte
<InlineCompare
	{columns}
	{ladderSizes}
	{previewText}
	{formatMatched}
	{baseMetrics}
	baseFontId={baseColumn?.fontId ?? ''}
	{metricsByFontId}
	matchedSizeFor={(fontId, baseSize) => {
		const formatted = formatMatched(fontId, baseSize);
		if (formatted == null) return null;
		return Number.parseFloat(formatted);
	}}
/>
```

Prefer passing `matchedSizeFor: (fontId, baseSize) => number | null` from `comparison.matchedSizeFor` through PreviewTabs (cleaner than parsing px strings). Update `+page.svelte` / PreviewTabs props accordingly:

```ts
matchedSizeFor: (fontId: string, baseSize: number) => number | null;
```

Keep `formatMatched` for the HTML readout.

- [ ] **Step 2: Rewrite InlineCompare to canvas rows**

Structure:

```svelte
<script lang="ts">
	import { getCachedFont } from '$lib/fonts/loader';
	import {
		computeRowLayout,
		drawInlineRow,
		sizeCanvasForDpr
	} from '$lib/fonts/inline-canvas';
	import type { ComparisonColumn, MetricsState, MetricsOk } from '$lib/fonts/types';

	let {
		columns,
		ladderSizes,
		previewText,
		formatMatched,
		matchedSizeFor,
		baseMetrics,
		baseFontId,
		metricsByFontId
	} = $props(/* types as above */);

	const PAD_X = 8;
	const PAD_Y = 8;
	const GUIDE = 'color-mix(in oklab, canvasText 25%, transparent)';
	const TEXT = 'canvasText';
	const SEP = 'color-mix(in oklab, canvasText 45%, transparent)';
</script>

<section class="flex flex-col gap-4">
	{#if baseMetrics?.status === 'error'}
		<p class="text-destructive text-sm">Base metrics unavailable</p>
	{:else if baseMetrics?.status !== 'ok'}
		<p class="text-muted-foreground text-sm">Loading metrics…</p>
	{:else}
		{#each ladderSizes as size (size)}
			<InlineRow
				{size}
				{columns}
				{previewText}
				{formatMatched}
				{matchedSizeFor}
				baseMetrics={baseMetrics}
				{baseFontId}
				{metricsByFontId}
			/>
		{/each}
	{/if}
</section>
```

Either extract a small inner `InlineRow.svelte` or use an `{#each}` with `bind:this` array — prefer a child component `InlineCanvasRow.svelte` in the same folder to keep `$effect` per canvas clean:

**Create:** `src/lib/components/InlineCanvasRow.svelte`

```svelte
<script lang="ts">
	import { getCachedFont } from '$lib/fonts/loader';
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
		metricsByFontId
	}: {
		baseSize: number;
		columns: ComparisonColumn[];
		previewText: string;
		formatMatched: (fontId: string, baseSize: number) => string | null;
		matchedSizeFor: (fontId: string, baseSize: number) => number | null;
		baseMetrics: MetricsOk;
		baseFontId: string;
		metricsByFontId: Record<string, MetricsState>;
	} = $props();

	let canvas: HTMLCanvasElement | undefined = $state();

	function toDrawFont(fontId: string): InlineDrawFont | null {
		const font = getCachedFont(fontId);
		if (!font) return null;
		return {
			fontId,
			getAdvanceWidth: (text, fontSize) => font.getAdvanceWidth(text, fontSize),
			draw: (ctx, text, x, y, fontSize) => font.draw(ctx, text, x, y, fontSize)
		};
	}

	$effect(() => {
		if (!canvas) return;
		const baseFont = toDrawFont(baseFontId);
		if (!baseFont) return;

		const ready = columns.flatMap((col) => {
			const metrics = metricsByFontId[col.fontId];
			const fontSize = matchedSizeFor(col.fontId, baseSize);
			const drawFont = toDrawFont(col.fontId);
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
		const ctx = sizeCanvasForDpr(canvas, layout.width, layout.height, window.devicePixelRatio || 1);
		ctx.clearRect(0, 0, layout.width, layout.height);
		drawInlineRow(ctx, layout, input, {
			guide: 'rgba(0,0,0,0.25)',
			text: '#111',
			separator: 'rgba(0,0,0,0.45)'
		});
	});
</script>

<div class="flex flex-col gap-1 border border-border p-3">
	<div class="text-muted-foreground text-xs tabular-nums">{baseSize}px base</div>
	<canvas bind:this={canvas} class="max-w-full"></canvas>
	<div class="text-muted-foreground flex flex-wrap gap-x-3 gap-y-1 text-xs">
		{#each columns as col (col.id)}
			<span>{col.family}: {formatMatched(col.fontId, baseSize) ?? '—'}</span>
		{/each}
	</div>
</div>
```

Use CSS variables if easy (`getComputedStyle` for foreground); otherwise hardcode muted dark lines acceptable for v1 on light background — if the app is light-only today, `#000` at 0.25 alpha is fine.

After writing Svelte files, run Svelte MCP `svelte-autofixer` on each until clean.

- [ ] **Step 3: Thread `matchedSizeFor` from page**

In `+page.svelte`, pass `matchedSizeFor={comparison.matchedSizeFor}` into `PreviewTabs`, and forward to `InlineCompare`.

- [ ] **Step 4: check + unit tests**

```bash
bun run check
bun run test:unit -- --run --project server
```

Expected: PASS.

- [ ] **Step 5: Manual smoke**

```bash
bun run dev
```

Confirm:

1. Inline tab selected by default  
2. Each ladder row shows canvas glyphs + five horizontal guides  
3. Changing base moves guides  
4. Columns tab still CSS ladder without guides  
5. Size readouts still show matched px  

- [ ] **Step 6: Commit**

```bash
git add src/lib/components/InlineCompare.svelte src/lib/components/InlineCanvasRow.svelte src/lib/components/PreviewTabs.svelte src/routes/+page.svelte
git commit -m "feat: render inline ladder with canvas glyphs and metric guides"
```

---

### Task 6: Sync parent design note (default tab)

**Files:**
- Modify: `docs/superpowers/specs/2026-07-17-fonts-x-height-compare-design.md` — note Inline is default and canvas-based; link to `2026-07-19-inline-canvas-metric-guides-design.md`

- [ ] **Step 1: Update parent UI bullet**

Change preview tabs bullet to state default is Inline; Inline uses canvas + metric guides per child spec; Columns unchanged.

- [ ] **Step 2: Commit**

```bash
git add docs/superpowers/specs/2026-07-17-fonts-x-height-compare-design.md
git commit -m "docs: note inline canvas guides as default preview"
```

---

## Plan self-review

| Spec requirement | Task |
| --- | --- |
| Default tab Inline | Task 5 |
| Base-font guides only | Task 4–5 |
| Inline only / always on / no labels / same color | Task 5 |
| OS/2 asc/desc/cap | Task 1 |
| Glyph fallbacks exist, unused | Task 2 |
| Canvas + opentype draw | Task 3–5 |
| HiDPI | Task 4 `sizeCanvasForDpr` |
| Skip failed non-base columns | Task 5 filter |
| Size matching unchanged | no matcher changes |
| Unit tests for ratios + layout | Tasks 1, 2, 4 |

No TBD placeholders. Types: `MetricsOk` fields and `InlineDrawFont` / `baseFont` are consistent across tasks.
