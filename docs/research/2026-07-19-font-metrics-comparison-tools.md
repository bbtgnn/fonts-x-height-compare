# Font Metrics Comparison Tools — Research Report

**Date:** 2026-07-19  
**Question:** Which websites/tools let users compare font metrics (x-height, ascenders, descenders, cap height, baseline, unitsPerEm, etc.) side-by-side or visually?  
**Method:** Exhaustive WebSearch (all assigned queries + variants) + WebFetch of primary tool pages. Claims below cite fetched page text unless noted.

---

## Executive summary

True **multi-font numeric metrics comparison** (tables of x-height / cap-height / UPM / OS/2 / hhea across 2+ fonts) is uncommon. Most “font compare” sites only preview sample text.

**Best confirmed options for metrics comparison:**

| Priority | Tool | Multi-font? | Metrics shown | Access |
| --- | --- | --- | --- | --- |
| 1 | [FontsDiff](https://fontsdiff.com/) | Yes (up to 5) | Visual Cap/X/Text/Line height indicators | Free, Google Fonts |
| 2 | [FontDiff](https://fontdiff.com/) | Yes (pair pages) | Numeric x-height & cap height (UPM units) | Free, Google Fonts + upload |
| 3 | [xheightable](https://www.xheightable.com/) | Yes (pair) | x-height % of cap, cap height % | Free catalog |
| 4 | [webfont\|test](https://webfont-test.com/) | Yes (up to 3) | Visual baseline / x / cap / asc / desc guides | Free, GF + upload + system |
| 5 | [go-type-metrics](https://github.com/BaseMax/go-type-metrics) | Yes (CLI `-compare`) | UPM, asc/desc, x/cap, ratios | Free CLI |
| 6 | [FontTableViewer](https://glyphs.uber.space/tools/fonttableviewer) | Yes (any N fonts) | Full OT tables incl. OS/2, hhea + HTML vertical metrics test | Free macOS app |

Many strong **single-font** inspectors exist (FontDrop, JAD Metrics Analyser, Capsize, font-line, opentype.js Font Inspector). They surface real metrics but do not compare two fonts in one view (except FontDrop’s newer compare subpage for *text samples*, not metrics tables).

---

## A. Confirmed: multi-font metrics comparison

### 1. FontsDiff

- **URL:** https://fontsdiff.com/
- **What it does:** Side-by-side Google Fonts tester (up to 5 cards). Each card shows **Cap-Height, X-Height, Text-Height, and Line-Height** indicators for visual proportion comparison. Also glyphs/specimen/variable axes.
- **Compare 2+ fonts?** Yes, up to 5.
- **Metrics:** Visual height guides (cap, x, text, line). Marketing claims “detailed X-height and Cap-height data.”
- **Free/paid:** Free (web app).
- **Catalog:** Google Fonts (auto-sync claimed within 24h). No local upload mentioned on fetched page.
- **Evidence:** “Each card shows Cap-Height, X-Height, Text-Height, and Line-Height to visually compare typography proportions.” / “FontsDiff provides detailed X-height and Cap-height data for every Google Font.”
- **Confidence:** **confirmed** (primary page fetched)

### 2. FontDiff (fontdiff.com — distinct from FontsDiff)

- **URL:** https://fontdiff.com/ · example pair: https://fontdiff.com/compare/inter-vs-poppins/
- **What it does:** Pair comparison engine with live preview plus a **Technical Specifications** table.
- **Compare 2+ fonts?** Yes (2-font pair pages; “Comparator Engine”).
- **Metrics:** Numeric **x-Height** and **Cap Height** in “units (UPM)”, plus glyph count, file size, features. Also “Height Variance” score. Claims grid alignment for x-height/baseline.
- **Free/paid:** Free web. Local TTF/OTF/WOFF upload (“files never leave your browser”).
- **Catalog:** Google Fonts + local upload.
- **Evidence (Inter vs Poppins page):** table rows `x-Height | 1118 units (UPM) | 548 units (UPM)` and `Cap Height | 1490 | 698`. Homepage: “Compare x-heights, apertures, and stroke weights side-by-side.”
- **Caveat:** Raw design units without showing each font’s `unitsPerEm` in the same table can mislead when UPMs differ (e.g. Inter vs Poppins).
- **Confidence:** **confirmed**

### 3. xheightable

- **URL:** https://www.xheightable.com/
- **What it does:** Font pairing by documented **x-height as % of cap height**, plus suggested line heights; primary/secondary picker with live sample.
- **Compare 2+ fonts?** Yes (primary + secondary pairing).
- **Metrics:** X Height %, Cap Height % (relative proportions), size/line-height suggestions.
- **Free/paid:** Free.
- **Catalog:** “over 100 fonts from Google, Adobe and Fontshare” (page also says 150+ elsewhere in marketing copy).
- **Evidence:** “xheightable is a tool for pairing fonts using their x-heights… Inter has an x-height of 76%.” Live UI shows “X Height 76% / Cap Height 66%.”
- **Confidence:** **confirmed**

### 4. webfont|test

- **URL:** https://webfont-test.com/
- **What it does:** Load up to **three** fonts; drag text to baseline; drag guide lines to compare heights visually.
- **Compare 2+ fonts?** Yes, up to 3.
- **Metrics:** Visual guides labeled **baseline, x-height, cap height, ascender height, descender height** (optical alignment, not necessarily OS/2 table dump).
- **Free/paid:** Free.
- **Catalog:** Google Fonts, websafe, system fonts by name, **custom upload**.
- **Evidence:** “analyze their x-height… Drag the font to align it to the baseline and drag the lines to compare font's heights.” Footer lists those five guides.
- **Confidence:** **confirmed**

### 5. go-type-metrics (CLI)

- **URL:** https://github.com/BaseMax/go-type-metrics
- **What it does:** Parse TTF/OTF; print metrics; **`-compare`** builds side-by-side tables.
- **Compare 2+ fonts?** Yes (N fonts).
- **Metrics:** Units/Em, Ascender, Descender, X-Height, Cap-Height, Line Gap, kerning estimate, em-normalized ratios, advance widths.
- **Free/paid:** Free (MIT), local CLI.
- **Catalog:** Upload/local files only.
- **Evidence:** README example comparison table with Liberation Sans/Serif/Mono columns for Units/Em, Ascender, Descender, X-Height, Cap-Height.
- **Confidence:** **confirmed** (README primary source; repo is low-star / may be young)

### 6. FontTableViewer (Glyphs / macOS)

- **URL:** https://glyphs.uber.space/tools/fonttableviewer
- **What it does:** Desktop app to open many TTFs/OTFs and **compare OpenType tables in columns**; generate HTML with **“Vertical metrics comparison”** of specified characters across selected fonts.
- **Compare 2+ fonts?** Yes, “any number.”
- **Metrics:** Full table comparison (includes OS/2, hhea, head → typoAscender, xHeight, CapHeight, unitsPerEm, etc.) + visual HTML vertical metrics test.
- **Free/paid:** Free macOS app (macOS 10.9+).
- **Catalog:** Local files.
- **Evidence:** “tool for viewing and comparing OpenType tables of any number of TTFs and CFFs.” / “Vertical metrics comparison: will show the specified characters next to each other in all selected fonts.”
- **Confidence:** **confirmed**

### 7. Actondon Font Overlay Comparison

- **URL:** https://actondon.com/tools/font-comparison
- **What it does:** Overlay 2–3 font families on same text; character-by-character cells; alignment modes include **baseline**, center, bottom, manual.
- **Compare 2+ fonts?** Yes (2–3).
- **Metrics:** Optical overlay / baseline alignment — **not** a numeric OS/2 dump.
- **Free/paid:** Free web.
- **Catalog:** Google Fonts or any CSS `font-family` (system/local).
- **Evidence:** “stacks two or three font families… controls for baseline, center, bottom, or manual glyph alignment.”
- **Confidence:** **confirmed** for visual/baseline compare; **not** full metrics table

---

## B. Strong single-font metrics inspectors (compare manually / multi-tab)

These **do extract real font metrics** but primarily for **one font at a time**. Useful building blocks; not dedicated multi-font comparators unless noted.

### 8. FontDrop!

- **URL:** https://fontdrop.info/
- **What it does:** Drag-drop OTF/TTF/WOFF; shows glyphs, OT features, languages, **raw tables** (name, head, hhea, maxp, OS/2, post, cmap, fvar, meta) via opentype.js. Subpages (per author Medium, Nov 2025): **Vertical Metrics Report** (values + visual), **Compare** (two fonts side-by-side *text/word samples*, less detail than main), Advance Width Report, Language Report, Search Glyphs.
- **Compare 2+ fonts?** Compare subpage = text samples; classic tip = two browser tabs. Vertical Metrics Report = **single font**.
- **Metrics:** Full hhea/OS/2/head including unitsPerEm, ascender/descender, sxHeight, sCapHeight (via Data/tables).
- **Free/paid:** Free; client-side (“Files are not uploaded to a server!”).
- **Evidence:** Working With Type page: “parse the following tables: name, head, hhea, maxp, os/2…” Medium: “This subpage displays all vertical metric values of a font both as values and visually.” Compare page: “primarily intended for viewing text and word samples.”
- **Confidence:** **confirmed** for metrics inspection; **likely** for vertical-metrics visual subpage (SPA hash routes thin on fetch); compare page = text, not metrics table

### 9. JAD Font Metrics Analyser

- **URL:** https://jadapps.app/font-tools/font-metrics-analyzer
- **What it does:** Upload font; extract vertical metrics from OS/2, hhea, head; JSON + recommended CSS line-height.
- **Compare 2+ fonts?** No (Pro tier allows more files per plan, but tool is per-analysis; guide says “One file per run”).
- **Metrics:** units-per-em, ascender, descender, x-height, cap-height, line-gap, underline; distinguishes hhea / OS/2 typo / OS/2 win.
- **Free/paid:** Free tier (5 MB · 1 file); Pro/Developer paid.
- **Evidence:** “We read units-per-em, ascender, descender, x-height, cap-height, line-gap…” / “runs entirely in your browser using opentype.js.”
- **Confidence:** **confirmed**

### 10. JAD Font Comparison Overlay

- **URL:** https://jadapps.app/font-tools/font-comparison-overlay
- **What it does:** Upload two fonts; glyph overlay (red/blue) at same em size.
- **Compare 2+ fonts?** Yes (exactly 2), **glyph shape** overlay — FAQ mentions spotting x-height differences optically, not dumping numbers.
- **Metrics:** Visual only (same em); related Metrics Analyser is separate.
- **Free/paid:** **Pro plan or higher**.
- **Evidence:** “Quick spot-check… x-height differences, advance widths…” / “Both glyphs render to the same canvas at the same em size.”
- **Confidence:** **confirmed** as visual glyph compare; **not** a metrics table tool

### 11. Font Metrics Inspector (Ultimate Design Tools)

- **URL:** https://ultimatedesigntools.com/tools/font-metrics-inspector/
- **What it does:** Upload font; inspect ascent, descent, x-height, cap-height, units-per-em, glyphs, variable axes; JSON export; visual overlays on glyphs.
- **Compare 2+ fonts?** No (single upload). Mentions comparing format file sizes (TTF/WOFF/WOFF2) for one face.
- **Free/paid:** Free online.
- **Evidence:** “Upload a font and inspect every metric: ascent, descent, x-height, cap-height, units-per-em…”
- **Confidence:** **confirmed**

### 12. Local Font Inspector (ud5)

- **URL:** https://en.ud5.com/tool/local-font-inspector (www.ud5.com path 404’d)
- **What it does:** Pick system fonts; visualize Baseline, x-height, Cap Height, Ascender, Descender via Canvas TextMetrics.
- **Compare 2+ fonts?** One font at a time in UI (swap fonts manually).
- **Metrics:** Rendered bounding-box metrics (not necessarily OS/2 table fields).
- **Free/paid:** Free.
- **Evidence:** “Inspect font metrics, x-height, cap height, ascenders & descenders from your system fonts” / “Metric Visualization: Baseline x-height Cap Height Ascender Descender”
- **Confidence:** **confirmed**

### 13. Font Metrics Visualizer (fand)

- **URL:** https://amagi.dev/font-metrics-viewer/ · https://github.com/fand/font-metrics-viewer
- **What it does:** Drop font file; show Units/Em, Ascent, Descent, Line Gap, Top to Baseline, Half Leading.
- **Compare 2+ fonts?** No.
- **Free/paid:** Free.
- **Confidence:** **confirmed** (page fetched; single-font drop zone)

### 14. Capsize (+ @capsizecss/metrics)

- **URL:** https://seek-oss.github.io/capsize/ · npm `@capsizecss/metrics`
- **What it does:** Size text by **cap height**; Metrics tab/JSON for selected font; library of Google + system metrics.
- **Compare 2+ fonts?** Website is one font at a time; library lets you import two metrics objects in code.
- **Metrics:** capHeight, ascent, descent, lineGap, unitsPerEm, xHeight, xWidthAvg.
- **Free/paid:** Free (open source).
- **Evidence:** Capsize site “Measurements / JSON”; package README property table.
- **Confidence:** **confirmed**

### 15. opentype.js Font Inspector

- **URL:** https://opentype.js.org/font-inspector.html
- **What it does:** Raw dump of head, hhea, OS/2, etc.
- **Compare 2+ fonts?** No.
- **Free/paid:** Free.
- **Confidence:** **confirmed**

### 16. font-line (CLI)

- **URL:** https://github.com/source-foundry/font-line
- **What it does:** `font-line report` prints full vertical metrics; can pass multiple paths (reports per file, not a merged comparison table). Also can *modify* line spacing.
- **Metrics:** TypoAsc/Desc, WinAscent/Descent, TypoLineGap, xHeight, CapHeight, hhea Ascent/Descent/lineGap, unitsPerEm, yMax/yMin, BTBD calcs, USE_TYPO_METRICS bit.
- **Free/paid:** Free (PyPI).
- **Confidence:** **confirmed** — excellent single/multi-file *reporting*, not a designed side-by-side UI

### 17. @adam-rocska/font-anatomy

- **URL:** https://github.com/adam-rocska/font-anatomy
- **What it does:** Node/CLI extract unitsPerEm, ascender, descender, xHeight, capHeight; relativize for comparison in scripts.
- **Compare 2+ fonts?** Library for comparison workflows, not a hosted UI.
- **Confidence:** **likely** (README from search; raw main README 404 on fetch — verify package path)

### 18. BaseMax / BaffinLee canvas metrics inspectors

- **URLs:** https://github.com/BaseMax/font-metrics-inspector · https://baffinlee.github.io/canvas-font-metrics-inspector/
- **What they do:** Overlay Canvas guides (baseline, x-height, cap, ascender, descender) or inspect `measureText` baselines.
- **Compare 2+ fonts?** Single font visualization.
- **Confidence:** **confirmed** for BaffinLee live page; BaseMax **likely** (README via search)

---

## C. Related: metric *matching* / fallback (2 fonts, not anatomy dump)

### 19. Font style matcher (Monica Dinculescu)

- **URL:** https://meowni.ca/font-style-matcher/
- **What it does:** Overlay web font vs fallback; tweak size/line-height/spacing to match **x-heights and widths** for FOUC/CLS reduction.
- **Compare 2+ fonts?** Exactly 2 (fallback + web).
- **Metrics:** Optical match via CSS controls — no OS/2 table readout.
- **Evidence:** “match the fallback font and the intended webfont’s x-heights and widths.”
- **Confidence:** **confirmed**

### 20. What the FOUT!

- **URL:** https://antoniocosentino.github.io/what-the-fout/
- **What it does:** Playground for `size-adjust`, `ascent-override`, `descent-override`, `line-gap-override` between Google Font and system fallback.
- **Compare 2+ fonts?** Yes (web + fallback), metric *overrides* not raw table compare.
- **Confidence:** **confirmed**

### 21. fontpie / Fallback-Adjuster

- **URLs:** https://github.com/pixel-point/fontpie · https://github.com/JanHoek/Fallback-Adjuster
- **What they do:** Generate or visually tune fallback metric overrides from custom font metrics.
- **Confidence:** **likely** (README/search; not all pages deep-fetched)

---

## D. Dead ends / promising but NOT metrics comparison

| Name | URL | Why it looked promising | What it actually is | Confidence |
| --- | --- | --- | --- | --- |
| **Typetester** (new + classic) | https://typetester.org/ · https://classic.typetester.org/ | “Compare fonts” + typography tester | Side-by-side **text preview** (size, weight, spacing). No x-height/UPM tables on fetched pages. | confirmed dead-end for metrics |
| **FontFYI Font Compare** | https://fontfyi.com/tools/compare/ | FAQ discusses x-height | Two-column **sample text** compare only. FAQ educates; UI does not show metric numbers. | confirmed dead-end |
| **TypeSmith Test Font Pairings** | https://typographysmith.com/test-font-pairings | Marketing mentions Metrics tab with x-height ratios | Fetched page shows Preview/Specimens/Characters/Compare for **visual** pairing. Metrics-tab claim in SEO copy was **not verified** in fetched HTML. Treat as **unverified**. | unverified / likely text compare |
| **Wakamai Fondue** | https://wakamaifondue.com/ | Font inspector famous in type community | “What can my font do?” — features/layout/capabilities. Fetch returned minimal SPA shell; not marketed as metrics comparison. | likely dead-end for metrics *comparison* |
| **Monotype Type Tester** | enterprise.monotype.com (docs) | Mentions type grid with baseline/x-height/cap | Paid Monotype catalog; specimen grid for *one* face, not open multi-font metrics tool. | likely (secondary article) |
| **JAD guides / font-converters anatomy pages** | jadapps.app guides, font-converters.com | Talk about comparing metrics | Educational articles + formulas, not interactive multi-font UIs. | confirmed docs-only |
| **letterPair** | https://github.com/AdityaBhattacharya1/letterPair | Compatibility via x-height etc. | Scoring library/tool for pairing; not a general metrics viewer. | likely |
| **font-style-matcher forks** | NadhifRadityo/font-style-matcher | Matches x-heights | Same as Meowni tool lineage. | confirmed related |

---

## E. Query-by-query coverage notes

| # | Query theme | Highest-signal hits |
| --- | --- | --- |
| 1 | “compare font metrics” | JAD overlay + Metrics Analyser, Local Font Inspector |
| 2 | x-height compare | xheightable, FontsDiff, FontDiff, webfont\|test |
| 3 | cap + x-height tool | FontsDiff, webfont\|test, Ultimate Design Tools, JAD |
| 4 | intitle font metrics | JAD Analyser, Ultimate Inspector, amagi visualizer, FontTableViewer |
| 5 | unitsPerEm online | JAD Analyser, Ultimate Inspector, Capsize, font-line |
| 6 | ascender/descender comparison | webfont\|test, go-type-metrics, TypeSmith (unverified), Local Font Inspector |
| 7 | side-by-side / overlay baseline | JAD overlay, Actondon, Font style matcher |
| 8 | site:github.com | go-type-metrics, font-anatomy, font-line, letterPair, font-metrics-viewer |
| 9 | playground/visualizer/inspector | Capsize, amagi, Ultimate, canvas inspectors, opentype.js |
| 10 | typetester / fonttester | Typetester = text only; Monotype grid = specimen; webfont\|test wins |
| 11 | Wakamai / FontDrop / opentype.js | FontDrop tables + vertical metrics subpage; Wakamai features; opentype.js inspector |
| 12 | vertical metrics / OS/2 typoAscender | font-line, FontTableViewer, FontDrop, Glyphs docs (not a compare app) |

**Extra variants run:** Capsize metrics, FontDiff vs FontsDiff, Fontdrop subpages, What the FOUT / fontpie, Font style matcher, TypeSmith metrics tab.

---

## F. Practical recommendation matrix

| Need | Use |
| --- | --- |
| Visual multi-font height guides in browser (Google Fonts) | **FontsDiff**, **webfont\|test** |
| Numeric x/cap side-by-side (catalog) | **FontDiff** pair pages, **xheightable** (ratios) |
| Optical overlay / baseline align | **webfont\|test**, **Actondon**, **Font style matcher** |
| Full OS/2 + hhea + UPM from binary | **FontDrop**, **JAD Metrics Analyser**, **Ultimate Inspector**, **opentype.js**, **font-line** |
| Scripted multi-font metric tables | **go-type-metrics `-compare`**, **font-line report**, Capsize metrics package |
| Desktop OT table columns | **FontTableViewer** |

---

## G. Gap (product insight)

There is **no dominant free web app** that (1) loads arbitrary fonts, (2) shows normalized ratios (`metric / unitsPerEm`), and (3) compares **3+ fonts** in one metrics table with shared baseline visualization. Closest web UIs are FontsDiff / FontDiff / webfont|test / xheightable (catalog-bound or optical). Closest engineering tools are **go-type-metrics** and **FontTableViewer**.

---

## Sources (primary, fetched)

- https://fontsdiff.com/
- https://fontdiff.com/ · https://fontdiff.com/compare/inter-vs-poppins/
- https://www.xheightable.com/
- https://webfont-test.com/
- https://jadapps.app/font-tools/font-metrics-analyzer
- https://jadapps.app/font-tools/font-comparison-overlay
- https://ultimatedesigntools.com/tools/font-metrics-inspector/
- https://en.ud5.com/tool/local-font-inspector
- https://amagi.dev/font-metrics-viewer/
- https://fontdrop.info/ · https://viktornuebel.com/typetools/fontdrop/ · https://viktornuebel.medium.com/fontdrop-subpages-75cb073fcb31
- https://glyphs.uber.space/tools/fonttableviewer
- https://opentype.js.org/font-inspector.html
- https://seek-oss.github.io/capsize/
- https://meowni.ca/font-style-matcher/
- https://antoniocosentino.github.io/what-the-fout/
- https://actondon.com/tools/font-comparison
- https://typetester.org/ · https://classic.typetester.org/
- https://fontfyi.com/tools/compare/
- https://github.com/BaseMax/go-type-metrics
- https://github.com/source-foundry/font-line
- https://baffinlee.github.io/canvas-font-metrics-inspector/
