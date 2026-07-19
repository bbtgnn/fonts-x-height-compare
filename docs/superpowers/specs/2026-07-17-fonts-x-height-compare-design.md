# Fonts x-height compare — Design Spec

**Date:** 2026-07-17  
**Status:** Approved for planning  
**Stack:** SvelteKit + TypeScript + Tailwind CSS + [shadcn-svelte](https://www.shadcn-svelte.com/docs/installation/sveltekit#run-the-cli)

## Goal

A client-only web app that compares two or more Google Fonts and computes font sizes that share the same x-height. The user sets a base font and a ladder of sizes; every other font gets a matched size. Visual proof (column ladder + inline multi-span line) supports the numbers.

Primary deliverable is **matched px sizes**; visual comparison is the verification layer.

## Out of scope (v1)

- Local font file upload (planned later; design leaves a clear extension point)
- Non-Regular weights/styles (Regular only)
- Server-side font parsing or precomputed metrics catalog
- Automated E2E tests
- Persistence beyond URL query state

## Architecture

Client-first SvelteKit app. No backend font APIs.

| Concern | Approach |
| --- | --- |
| Catalog | Bundled or one-shot Google Fonts family list (JSON) for searchable dropdowns |
| Display fonts | Google Fonts CSS injection for rendering preview text |
| Metrics | Fetch parseable font binary; parse with **opentype.js** |
| x-height | Prefer OpenType `OS/2.sxHeight`; if missing/zero, measure glyph `x` outline height; store ratio `xHeight / unitsPerEm` |
| Matching | `matchedSize = baseSize × (baseRatio / fontRatio)` |
| Sharing | Serialize comparison state into the URL query string |
| UI kit | shadcn-svelte (scaffold/init with `-y`) |

### Module boundaries

1. **`font-catalog`** — family list + search filter; no metrics
2. **`font-loader`** — CSS load for display; binary fetch for parsing; exposes ready/error status per family
3. **`font-metrics`** — opentype parse → `{ ratio, source: 'os2' | 'glyph' }` or error
4. **`size-matcher`** — pure functions: given base ratio, target ratio, base px → matched px
5. **`comparison-state`** — columns, base id, preview text, ladder, URL sync
6. **UI** — page + shadcn components; reads state, displays derived sizes

Each unit has one job and a narrow interface so metrics logic can be unit-tested without the DOM.

## UI & layout

Single main page, top → bottom:

1. **Toolbar** — editable preview text; Add font; indicator of which column is base
2. **Preview tabs** — toggle **Inline** vs **Columns** (default **Inline**):
   - **Inline:** canvas-rendered size ladder (opentype-drawn text per row; all fonts at matched sizes) with base-font metric guides — see [Inline canvas metric guides](./2026-07-19-inline-canvas-metric-guides-design.md)
   - **Columns:** size ladder grid (one cell per font per ladder size) — unchanged
3. **Columns (headers)** — searchable Combobox, Set as base, Remove (if more than 2). Default **2** columns; soft cap **6**

Per-column loading and error states; failures in one column do not block others.

### shadcn-svelte usage

- Combobox / Command — font family search
- Input / Textarea — preview text
- Button — add / remove / set base
- Tabs — Columns vs Inline preview
- Badge — base marker; optional metric source (`os2` / `glyph`)

Scaffold: create SvelteKit with Tailwind, then `shadcn-svelte init` / add components with **`-y`** where supported.

## Data flow & state

**Comparison state:**

- `columns: { id, family }[]`
- `baseId`
- `previewText`
- `ladderSizes: number[]` (default `[128, 72, 48, 32, 24, 16, 12]`)
- `inlineStep: number` (default `16`; retained for backward-compatible URL parsing only — **not used by the UI**; both preview tabs use the full `ladderSizes` list)

**Metrics cache** keyed by family: `{ ratio, source, status }`. Load once per family; reuse across ladder rows.

**Derived sizes:** for each ladder step `S` and column `c`:

- if `c` is base → `S`
- else → `S × (base.ratio / c.ratio)`

Display matched size to **1 decimal place** (e.g. `14.2px`) and apply that value as CSS `font-size`.

**URL sync:** hydrate from query on load; write on change (debounced). Example shape:

```
?fonts=Inter,Roboto&base=0&text=The%20quick%20brown%20fox%20jumps%20over%20the%20lazy%20dog&ladder=12,16,24,32,48&inline=16
```

- `fonts` — comma-separated family names (order = columns)
- `base` — **0-based index** into `fonts` (not a stable id). Out-of-range → `0`
- `text`, `ladder`, `inline` — as above; omit any to use defaults. `inline` is parsed for backward compatibility but **not used by the UI** (both tabs use the full `ladderSizes` list)

Invalid or missing params fall back to defaults without crashing.

## x-height resolution algorithm

```
parse font with opentype.js
unitsPerEm = font.unitsPerEm
if OS/2.sxHeight exists and > 0:
  return { ratio: sxHeight / unitsPerEm, source: 'os2' }
else:
  glyph = font.charToGlyph('x')
  if glyph has usable path bounds with height > 0:
    return { ratio: glyphHeight / unitsPerEm, source: 'glyph' }
  else:
    fail: metrics unavailable
```

Binary format: prefer TTF/OTF when available from Google Fonts; if only WOFF/WOFF2 is reachable, decode to a format opentype.js can parse (implementation detail for the plan — must not block Regular Google Fonts families).

## Errors & edge cases

| Case | Behavior |
| --- | --- |
| Unknown family | Column error; others continue |
| Binary fetch/parse fail | Retry once; then error. CSS preview may still show if CSS loaded; sizes blank until metrics succeed |
| Missing sxHeight and no `x` | Metrics unavailable error for that column |
| Base has no metrics | Do not invent sizes for others; show “base metrics unavailable” |
| Corrupt URL | Ignore bad params; use defaults |
| At 6 columns | Disable Add font |

## Testing (v1)

- **Unit:** x-height resolution (OS/2 vs glyph fallback) with fixtures
- **Unit:** size-matching formula with fixed ratios
- **Unit:** URL encode/decode round-trip
- **Manual:** 2–3 known Google Fonts; switch base; confirm Columns and Inline tabs update across all ladder sizes

No automated E2E in v1.

## Defaults

| Setting | Value |
| --- | --- |
| Columns | Inter, Roboto (base = Inter / index 0) |
| Weight/style | Regular only |
| Ladder | 128, 72, 48, 32, 24, 16, 12 |
| Inline step | 16 (URL-parsed for backward compatibility; not used by UI — both tabs use full ladder) |
| Preview text | `The quick brown fox jumps over the lazy dog` |
| Max columns | 6 |
| Size display | 1 decimal px |

## Success criteria

1. User picks Google Fonts via search, sets any column as base, and sees matched sizes for the ladder.
2. Changing base or preview text updates both preview tabs (column ladder and inline ladder).
3. Shared URL recreates the same comparison (fonts, base, text, ladder).
4. Metric source prefers OS/2 and falls back to measuring `x` when needed.

## Future extensions (not v1)

- Local file upload into the same column model
- Weight / style pickers per family
- Optional server cache or precomputed metrics catalog if client parse latency becomes painful
