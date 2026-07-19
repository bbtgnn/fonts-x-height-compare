# Inline canvas metric guides — Design Spec

**Date:** 2026-07-19  
**Status:** Approved for planning  
**Parent:** [2026-07-17-fonts-x-height-compare-design.md](./2026-07-17-fonts-x-height-compare-design.md)  
**Stack:** unchanged (SvelteKit + TypeScript + Tailwind + shadcn-svelte + opentype.js)

## Goal

Make **Inline** the default preview, and render each inline ladder row on a **canvas** using **opentype.js glyph paths** so text and typographic guides share one coordinate system. Guides are the **base font’s** baseline, x-height, capital height, ascender, and descender — always on, lines only (no labels), one muted stroke color.

Primary deliverable remains **matched px sizes**; canvas proof is the verification layer for Inline.

## Out of scope

- Metric guides on the Columns tab
- Toggle to hide guides
- Using glyph-measurement fallbacks for ascender / descender / cap (helpers may exist; must not be wired)
- Persisting tab selection in the URL
- Drawing Columns preview with canvas
- Changing size-matching formula or URL schema (except unused fields stay as today)

## Decisions (locked)

| Topic | Choice |
| --- | --- |
| Default tab | Inline |
| Whose metrics | Base font only |
| Where guides appear | Inline only |
| Visibility | Always on in Inline |
| Labels | None |
| Guide color | Same muted color for all five lines |
| Metric source | OS/2 only (`sTypoAscender`, `sTypoDescender`, `sCapHeight`, plus existing x-height path) |
| Glyph fallbacks | Implement helpers; **do not call** them from the live parse path |
| Rendering | Canvas + opentype path drawing (not CSS text + overlay) |

## Architecture

### Module boundaries

1. **`font-metrics`** — Extend parse result with OS/2-derived ratios:
   - `ratio` — x-height (unchanged: prefer `OS/2.sxHeight`, else glyph `x`; still used for matching)
   - `ascenderRatio` — `sTypoAscender / unitsPerEm`
   - `descenderRatio` — `sTypoDescender / unitsPerEm` (typically negative)
   - `capHeightRatio` — `sCapHeight / unitsPerEm`
   - If any of ascender / descender / cap OS/2 fields is missing or zero → fail metrics for that font (strict OS/2 path for this feature). X-height may still resolve via glyph `x`; that does not exempt missing typo/cap fields.
   - Export unused glyph-fallback helpers (e.g. measure `H`, `h`/`d`, `g`/`p`/`y`) for future wiring; unit-test them in isolation.

2. **`font-loader` / font runtime** — Cache parsed `opentype.Font` per `fontId` alongside metrics. Columns CSS preview continues to use Google Fonts CSS; Inline canvas uses the cached Font only.

3. **`inline-canvas`** — Pure draw helper (no Svelte): given base metrics, fonts, matched sizes, preview text, and canvas 2D context → paint one ladder row (guides + glyphs). HiDPI: scale backing store by `devicePixelRatio`; CSS size in layout pixels.

4. **`comparison-state`** — Unchanged matching API; ensure runtime load exposes Font where Inline needs it (may extend cache access without changing URL state).

5. **UI**
   - `PreviewTabs` — default `tab = 'inline'`; tab still local `$state` (not URL).
   - `InlineCompare` — one `<canvas>` per ladder size; HTML size readout under each canvas (`Family: Npx`) retained.
   - `SizeLadder` / Columns — unchanged.

### Coordinate system

- Establish a baseline Y in canvas space for the row.
- Place glyphs with opentype’s baseline convention (`getPath(text, x, baselineY, fontSizePx)` → fill).
- Guide Y positions from **base** font at that row’s **base** size:
  - baseline: `baselineY`
  - x-height: `baselineY - ratio × baseSize`
  - cap height: `baselineY - capHeightRatio × baseSize`
  - ascender: `baselineY - ascenderRatio × baseSize`
  - descender: `baselineY - descenderRatio × baseSize` (descenderRatio &lt; 0 → line below baseline)
- Canvas height fits base ascender→descender at that size plus padding. Width is the sum of advance widths for each column’s preview string at its matched size, plus separator advances.

### Inline row draw order

1. Clear; fill background as needed for contrast with muted guides.
2. Draw five full-width horizontal guides (same stroke).
3. Left → right: for each column with ok metrics + Font, draw `previewText` at matched size; between columns draw muted ` · ` separator (may use base font or a fixed simple path; prefer base font for consistency).
4. Skip failed non-base columns entirely (no empty gap; drop the adjacent separator); size readout shows `—`.

## Error handling

| Case | Behavior |
| --- | --- |
| Base metrics error | No invented sizes; show “Base metrics unavailable”; do not draw canvases |
| Base still loading | Do not draw; existing loading affordance |
| Non-base column error | Omit that span; other columns still draw; readout `—` |
| Missing OS/2 typo/cap fields | Metrics `error` for that font |
| Font binary fetch/parse fail | Same retry-once then error as today |

## Testing

- **Unit:** OS/2 ratio extraction; missing-field failures; glyph-fallback helpers in isolation (not wired); pure layout math (guide Ys, width sum) with Font-like mocks.
- **Manual:** App opens on Inline; five guides visible; change base → guides follow new base metrics; Columns tab unchanged; sizes still match on x-height.

## Success criteria

1. Default preview tab is Inline.
2. Each Inline ladder row is canvas-rendered with opentype glyph paths.
3. Five same-color, unlabeled guides from the base font: baseline, x-height, cap height, ascender, descender.
4. Size matching still uses x-height ratios as today.
5. Glyph fallbacks for asc/desc/cap exist in code but are not used by the live parse path.

## Relationship to parent spec

Updates parent UI defaults: Inline is the primary/default preview; Inline visual proof is canvas-based with metric guides. Columns ladder remains CSS-based visual proof without guides. Parent x-height matching and URL state rules stand unless noted above.
