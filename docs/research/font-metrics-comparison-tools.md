# Research: Websites/apps that compare typographic metrics between fonts

**Date:** 2026-07-19  
**Question:** What lesser-known or niche browser tools exist to compare font metrics (x-height, ascenders, cap height, OS/2 / hhea tables, etc.) across typefaces?

## Verdict (gap)

**No perfect match exists.** Nothing found combines all of:

1. Arbitrary multi-font TTF/OTF/WOFF upload  
2. Side-by-side **normalized** vertical-metrics dashboard (x-height, cap height, typo/win/hhea ascenders & descenders)  
3. Visual metric guides (baseline / x-height / cap / ascender lines)

Nearest alternatives cluster into three incomplete categories:

| Category | Best examples | Missing piece |
| --- | --- | --- |
| Multi-font **visual** proportion compare | FontsDiff, xheightable | Arbitrary file upload / full OS/2+hhea |
| Single-font **table** inspectors | Mass-Driver Overview, opentype.js inspector, JAD Metrics Analyser, FontDrop | True multi-font metrics dashboard |
| Catalog / foundry / academic explorers | Typotheque Compare, Anatomy of a Thousand Typefaces | User-uploaded fonts |

---

## Ranked closest matches

Ranking favors: multi-font comparison → vertical metrics (x-height / ascenders) → browser upload of real font files → niche/academic value.

### 1. FontsDiff — multi-font visual metrics dashboard (Google Fonts)

- **URL:** https://fontsdiff.com/
- **Capabilities:** Up to 5 side-by-side cards; each shows Cap-Height, X-Height, Text-Height, and Line-Height indicators; glyph/specimen tabs; variable axes; sync mode.
- **Multi-font comparison:** **Yes** (primary UX).
- **Upload TTF/OTF:** No (Google Fonts catalog only).
- **OS/2 / hhea raw tables:** No (rendered proportion guides, not binary tables).
- **Why ranked #1:** Closest product-shaped “compare metrics across fonts” web UI found.

### 2. xheightable — niche x-height pairing tool

- **URL:** https://xheightable.com/
- **Capabilities:** Documents x-height % (and cap height %) for 100+ fonts from Google, Adobe, Fontshare; suggests secondary fonts with matching x-height; live paired specimen with size compensated for optical match.
- **Multi-font comparison:** **Yes** (primary + secondary).
- **Upload:** No (curated catalog).
- **Why ranked #2:** Most purpose-built niche tool for the specific “compare x-heights to pair fonts” job.

### 3. Font Anatomy (Pirillo Arcade) — upload inspector + Compare tab

- **URL:** https://arcade.pirillo.com/font-anatomy.html
- **Capabilities:** Client-side drop of `.ttf` / `.otf` / `.woff`; tabs include Metrics, Vert. Metrics, Tables, and **Compare** (second-font drop); glyphs, OT features, axes, CSS export.
- **Multi-font comparison:** **Partial** (2-font Compare + dedicated metrics tabs on the primary font).
- **OS/2 / hhea:** Likely via Metrics / Vert. Metrics / Tables (client-side parser).
- **Why ranked #3:** Best upload-based tool that both exposes vertical metrics *and* has an explicit second-font compare surface.

### 4. The Anatomy of a Thousand Typefaces (Florian Schulz) — academic library explorer

- **URL:** https://useratio.com/the-anatomy-of-a-thousand-typefaces  
- **Original (dead):** `getflourish.github.io/anatomy-of-typefaces` (404; replaced per Google Fonts trivia).
- **Capabilities:** Explores Google Fonts by measured characteristics (contrast, x-height, width, weight) via opentype.js; distribution / misfit exploration (~20 MB data load).
- **Multi-font comparison:** **Yes** at library scale (explore/filter), not pairwise upload.
- **Upload:** No.
- **Why ranked #4:** Strongest academic/design-research artifact for metric-driven typeface comparison.

### 5. Mass-Driver Overview — foundry single-font metrics summary

- **URL:** https://workshop.mass-driver.com/overview  
- **Hub:** https://workshop.mass-driver.com/
- **Capabilities:** Drop OTF/TTF/WOFF; shows UPM, average width, **x Height**, **Cap Height**, **TypoAscender**, **TypoDescender**, name table, features; local-only processing.
- **Multi-font comparison:** **No**.
- **Why ranked #5:** Cleanest foundry-made “what are this font’s vertical metrics?” web tool; open two tabs manually to compare.

### 6. JAD Font Metrics Analyser — OS/2 + hhea + head extractor

- **URL:** https://jadapps.app/font-tools/font-metrics-analyzer  
- **Suite:** https://jadapps.app/font-tools  
- **Capabilities:** Reads UPM, ascender, descender, x-height, cap-height, line-gap, underline; explains hhea vs OS/2 typo vs OS/2 win; JSON + CSS line-height recommendation; client-side opentype.js. Pro plan mentions multi-file limits (not a metrics dashboard). Sibling **Font Comparison Overlay** compares glyphs, not metric tables.
- **Multi-font comparison:** **No** (single-file analyser; overlay tool is glyph-focused).
- **Why ranked #6:** Strongest dedicated vertical-metrics table reader among browser tools.

### 7. opentype.js Font Inspector — raw OpenType tables

- **URL:** https://opentype.js.org/font-inspector.html  
- **Related:** https://opentype.js.org/ (glyph metrics drawing demo)  
- **Fork with picker:** https://oyiptong.github.io/opentype.js/font-inspector-picker.html
- **Capabilities:** Raw dump of `head`, `hhea`, `OS/2`, `maxp`, `name`, `post`, `cmap`, `fvar`, GSUB, kern, etc.
- **Multi-font comparison:** **No**.
- **Why ranked #7:** Canonical browser demo for inspecting OS/2 (`sTypoAscender`, `usWinAscent`, `sxHeight`, …) and hhea.

### 8. FontDrop! — popular drop inspector (+ glyph compare)

- **URL:** https://fontdrop.info/  
- **Compare:** https://fontdrop.info/#/compare
- **Capabilities:** Local drop; Glyphs / OT / Text / Waterfall / Data (includes OS/2 Windows Metrics); Compare = glyph-set differences between two fonts.
- **Multi-font comparison:** **Partial** (glyph inventory, not vertical-metrics dashboard).
- **Why ranked #8:** Widely used niche inspector; Data tab covers tables, Compare does not target x-height/ascenders.

### 9. Ultimate Design Tools — Font Metrics Inspector

- **URL:** https://ultimatedesigntools.com/tools/font-metrics-inspector/
- **Related:** https://ultimatedesigntools.com/tools/optical-size-adjuster/ (`font-size-adjust` / ex-height ratios)
- **Capabilities:** Upload; ascent/descent/x-height/cap-height/UPM; OS/2 + hhea; visual overlays; WOFF2 via wawoff2; JSON export; measures `sxHeight` or glyph bbox fallback.
- **Multi-font comparison:** **No**.

### 10. Capsize website — metrics for layout trimming

- **URL:** https://seek-oss.github.io/capsize/
- **Packages:** `@capsizecss/metrics`, `@capsizecss/unpack`
- **Capabilities:** Pick Google / system / URL / upload; Metrics tab with capHeight, ascent, descent, lineGap, unitsPerEm, xHeight; generates trim CSS. One font at a time.
- **Multi-font comparison:** **No** (fallback guidance only).

### 11. Typotheque Compare — foundry proportional metrics

- **URL example:** https://www.typotheque.com/fonts/compare/196 (Zed Text)
- **Capabilities:** Per-family x-height % of font size, width vs Helvetica/Times, italic angle, style system; catalog FontTester historically supported two Typotheque fonts.
- **Multi-font comparison:** **Partial** (within Typotheque catalog / related system).
- **Upload:** No.
- **Fontstand note:** Rental/trial app with Indra Kupferschmid’s 66 visual parameters (incl. x-height filters)—not a public metrics-compare web app. Typekit/Adobe Fonts expose some classification metadata via API historically (see Schulz write-up), not a public compare dashboard.

### 12. Typography Insight (iOS / iPad / visionOS) — educational overlay compare

- **App Store:** https://apps.apple.com/us/app/typography-insight-for-iphone/id516501242
- **Capabilities:** Side-by-side and overlay comparison; type anatomy education; system + (optional) Adobe fonts; visual letterform inspection.
- **Multi-font comparison:** **Yes** (visual anatomy, not OS/2 tables).
- **Web upload:** No.

### 13. What the FOUT! — size-adjust / metric-override playground

- **URL:** https://antoniocosentino.github.io/what-the-fout/
- **Related:** https://github.com/JanHoek/Fallback-Adjuster
- **Capabilities:** Live overlay of web font vs system fallback; tweak `size-adjust`, `ascent-override`, `descent-override`, `line-gap-override`; export CSS.
- **Multi-font comparison:** **Yes** (primary vs fallback), but for CLS/fallback matching—not browsing raw metrics.

### 14. Diffenator3 (WASM) — binary/feature diff of two fonts

- **URL:** https://googlefonts.github.io/diffenator3/
- **Capabilities:** Client-side two-font comparison of glyphs, kerning, features, language support; HTML report.
- **Multi-font comparison:** **Yes**, but not a vertical-metrics / x-height dashboard.

### 15. Vertical Metrics Checker — browser rendering of vertical metrics

- **URL:** https://vertical-metrics.netlify.app/
- **Capabilities:** Test how browsers respect a font’s vertical metrics (engineering check page).
- **Multi-font comparison:** **No**.

---

## Browser uploaders that show OS/2 and hhea (single-font)

| Tool | URL | Notes |
| --- | --- | --- |
| opentype.js Font Inspector | https://opentype.js.org/font-inspector.html | Raw `hhea` + `OS/2` |
| FontDrop! Data tab | https://fontdrop.info/ | OS/2 and Windows Metrics section |
| JAD Font Metrics Analyser | https://jadapps.app/font-tools/font-metrics-analyzer | Explicit typo / win / hhea explanation |
| Ultimate Design Tools Inspector | https://ultimatedesigntools.com/tools/font-metrics-inspector/ | OS/2 + hhea + visual overlays |
| Font Anatomy | https://arcade.pirillo.com/font-anatomy.html | Metrics + Vert. Metrics + Tables |
| Mass-Driver Overview | https://workshop.mass-driver.com/overview | TypoAsc/Desc, x/cap height (summary) |
| Font Info | https://fontinfo.app/ | Metadata incl. ascender/descender; glyph metrics |
| Wakamai Fondue | https://wakamaifondue.com/ | Features/language focus, not metrics compare |

---

## HarfBuzz / shaping tools (adjacent, not metric compare)

| Tool | URL | Relevance |
| --- | --- | --- |
| Crowbar | https://dealer.simon-cozens.org/crowbar/ (also github.com/simoncozens/crowbar) | GSUB/GPOS debug with HarfBuzz; drop OTF |
| harfbuzz-world | https://harfbuzz-world.cc/ | Shape/subset/raster playground |
| hbfontcompare | https://github.com/MattMatic/hbfontcompare | HarfBuzz JS font compare (shaping/bboxes) |
| preact-wasm-font-inspector | https://github.com/smart-developer1791/preact-wasm-font-inspector | Metadata + HarfBuzz shaping workbench |

These visualize advances/origins/bboxes during shaping—not OS/2 x-height comparison dashboards.

---

## Observable / npm / CLI (no polished multi-font web product)

| Resource | URL | Notes |
| --- | --- | --- |
| Inter font metrics in pixels | https://observablehq.com/@grantcuster/inter-font-metrics-in-pixels | Single-font Observable notebook |
| opentype.js notebooks | e.g. https://observablehq.com/@kelleyvanevert/morphing-glyphs-with-opentype-js-and-flubber | Glyph/path demos, not metrics dashboards |
| google-font-metrics | https://github.com/drwpow/google-font-metrics | Puppeteer-measured `ex`/`ch`/`em` for Google Fonts |
| @adam-rocska/font-anatomy | https://github.com/adam-rocska/font-anatomy | CLI/JSON relative x-height/cap/ascender |
| go-type-metrics | https://github.com/BaseMax/go-type-metrics | CLI multi-font comparison table |
| letterPair | https://github.com/AdityaBhattacharya1/letterPair | Pairing score from x-height/contrast (repo; not a polished public web app found) |
| FontMetrics (canvas) | https://github.com/derekmiranda/FontMetrics | JS library measuring x-height via canvas |

**Are.na:** No durable public Are.na channel or block collection specifically for font-metrics comparison tools surfaced in search.

**Modular scale tools:** Generators (e.g. type-scale CSS builders) do not read font x-height; Capsize / font-size-adjust tools are the related metric-aware alternatives.

---

## Query coverage notes

| Query theme | Outcome |
| --- | --- |
| x-height ratio / relative x-height tools | xheightable, FontsDiff, Ultimate Optical Size Adjuster, Capsize |
| optical size metrics | Mostly `opsz` / CSS optical-sizing demos—not multi-font metric tables |
| filetype:html xHeight capHeight | Limited; JS apps dominate over static HTML |
| fontkit / opentype.js / fonteditor demos | opentype.js official demos; fontkit is library-only |
| HarfBuzz visualization | Crowbar, harfbuzz-world, hbfontcompare |
| winAscent / sTypoAscender viewers | JAD analyser, opentype.js inspector, Glyphs scripts (desktop) |
| Foundry sites | Typotheque Compare + Fontstand filtering metadata; Mass-Driver Workshop |
| font-size-adjust playgrounds | What the FOUT!, Ultimate Optical Size Adjuster, Chrome Fontaine/Capsize ecosystem |
| Observable | Sparse; Grant Custer Inter notebook is the clearest metrics example |
| Fontstand / Typekit | Trial/rental + classification metadata—not public metric-compare UIs |

---

## Sources (primary)

- https://fontsdiff.com/
- https://xheightable.com/
- https://arcade.pirillo.com/font-anatomy.html
- https://useratio.com/the-anatomy-of-a-thousand-typefaces
- https://workshop.mass-driver.com/overview
- https://jadapps.app/font-tools/font-metrics-analyzer
- https://opentype.js.org/font-inspector.html
- https://fontdrop.info/
- https://ultimatedesigntools.com/tools/font-metrics-inspector/
- https://seek-oss.github.io/capsize/
- https://www.typotheque.com/fonts/compare/196
- https://antoniocosentino.github.io/what-the-fout/
- https://googlefonts.github.io/diffenator3/
- https://tofutype.ca/type-design-resources/ (curated tool list)
- Medium: Florian Schulz, “The Anatomy of a Thousand Typefaces”
- Typotheque blog: Fontstand filtering / FontTester updates
