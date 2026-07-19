# Research: Font comparison tools with metric overlays

**Date:** 2026-07-19  
**Method:** WebSearch (12 assigned queries + known-tool queries) + WebFetch verification  
**Question:** Which websites compare fonts visually with metric overlays (baselines, x-height lines, cap-height guides), even without numeric tables?

---

## Best matches (ranked)

| Rank | Tool | Why | URL |
| --- | --- | --- | --- |
| **1** | **webfont\|test** | Explicit multi-font compare (up to 3) with **draggable** baseline / x-height / cap height / ascender / descender lines | https://webfont-test.com/ |
| **2** | **FontsDiff** | Side-by-side Google Fonts cards with Cap-Height, X-Height, Text-Height, Line-Height **indicators**; multi-card sync | https://fontsdiff.com/ |
| **3** | **Variable Font Debugger** | Clear labeled metric **guides** (baseline, ascender, cap height, x-height, descender) from font-file metrics; upload one font | https://saewitz.com/variable-font-debugger |
| **4** | **BaseMax Font Metrics Inspector** | Canvas overlays for baseline, x-height, cap-height, ascender, descender (system-font dropdown; not multi-font race) | https://basemax.github.io/font-metrics-inspector/ |
| **5** | **Pallasart Font Tester** | Same interaction model as webfont\|test (fork), 2 fonts | https://www.pallasweb.com/font-tester.html |
| **6** | **Font Style Matcher** | Ghosting / overlay to match optical x-height & width (no guide lines; best for FOUC pairing) | https://meowni.ca/font-style-matcher/ |
| **7** | **Actondon Font Overlay** | 2–3 font glyph **ghosting** with baseline / center / bottom / manual alignment | https://actondon.com/tools/font-comparison |
| **8** | **Capsize playground + Alex Font Playground** | Cap-height–normalized sizing / trim preview; compare by matched cap height | https://seek-oss.github.io/capsize/ · https://font-playground.alexkreidler.com/ |

Closest gap vs this project’s goal (matched sizes **plus** shared baseline/x-height/cap/ascender/descender guides across fonts): **webfont|test** and **FontsDiff**. Few tools combine both matched sizing and shared guide overlays.

---

## Tools that DO show/compare metrics or metric guides

### Visual metric lines / overlays (primary interest)

| Tool | What it shows | Multi-font? | Source |
| --- | --- | --- | --- |
| **webfont\|test** | Draggable lines: baseline, x-height, cap height, ascender, descender; drag text to baseline | Up to 3 (Google / system / upload) | https://webfont-test.com/ |
| **Pallasart Font Tester** | Same line set as webfont\|test; Apache 2.0 adaptation | Up to 2 | https://www.pallasweb.com/font-tester.html |
| **FontsDiff** | Per-card Cap-Height, X-Height, Text-Height, Line-Height indicators for visual proportion compare | Up to 5 Google Fonts cards | https://fontsdiff.com/ |
| **Variable Font Debugger** | Labeled guides: Baseline (0), Ascender, Cap Height, X-Height, Descender + numeric design units | Single uploaded VF (defaults to Roboto Flex) | https://saewitz.com/variable-font-debugger |
| **BaseMax Font Metrics Inspector** | Canvas guides: Ascender, Cap Height, X-Height, Baseline, Descender, line-height bounds | Single sample; system fonts from dropdown | https://basemax.github.io/font-metrics-inspector/ · https://github.com/BaseMax/font-metrics-inspector |
| **Ultimate Design Tools — Font Metrics Inspector** | Claims metrics “visually with units overlaid on glyphs”; also numeric OS/2-style tables (ascent, x-height, cap-height, UPM, axes) | Single upload | https://ultimatedesigntools.com/tools/font-metrics-inspector/ |
| **Font Metrics Visualizer (fand)** | Visualizes Units/Em, Ascent, Descent, Line Gap, top-to-baseline / half-leading math | Single drop | https://amagi.dev/font-metrics-viewer/ · https://github.com/fand/font-metrics-viewer |
| **Font Anatomy** | Tabs: Metrics, Vert. Metrics, Compare (second font drop); specimen + metadata | Compare tab for 2 files | https://arcade.pirillo.com/font-anatomy.html |
| **Canvas Font Metrics Inspector (BaffinLee)** | Inspects canvas `measureText` baselines / alignment (dev-oriented) | Single | https://baffinlee.github.io/canvas-font-metrics-inspector/ |

### Overlay / ghosting (metrics via eye, not guide rails)

| Tool | What it shows | Source |
| --- | --- | --- |
| **Font Style Matcher** | Overlapped fallback vs webfont; adjust size/spacing to match x-heights & widths | https://meowni.ca/font-style-matcher/ |
| **Actondon Font Overlay Comparison** | Stack 2–3 families with opacity; per-glyph cells; baseline/center/bottom/manual align | https://actondon.com/tools/font-comparison |
| **TypeSmith Test Font Pairings** | Docs: Side by Side, **Stacked** (opacity), **Metrics** (x-height, cap height, ascender/descender ratios) | https://typographysmith.com/test-font-pairings |

### Numeric metrics (tables / CSS), limited or no multi-font guide overlay

| Tool | What it shows | Source |
| --- | --- | --- |
| **FontDrop** | Full table dump including OS/2 `sxHeight`, `sCapHeight`, hhea ascender/descender; waterfall specimen — **no** metric guide overlay for compare | https://fontdrop.info/ |
| **JAD Apps Font Metrics Analyser** | UPM, ascender, descender, x-height, cap-height, line-gap → JSON + CSS line-height; browser-local | https://jadapps.app/font-tools/font-metrics-analyzer |
| **Fontspector (web)** | QA HTML report via drag-drop WASM; metrics-related **checks**, not visual guides | https://fonttools.github.io/fontspector/ · https://github.com/fonttools/fontspector |
| **Capsize** | Cap-height / line-gap sizing from font metrics; trim preview | https://seek-oss.github.io/capsize/ |
| **@capsizecss/metrics** | Programmatic metrics for system + Google Fonts | https://www.npmjs.com/package/@capsizecss/metrics |
| **FontDiff.com** | Marketing: “Compare x-heights…”, “Grid Alignment” for x-height/baseline; pairing list pages | https://fontdiff.com/ · https://fontdiff.com/compare |

---

## Tools that only do text specimen comparison (partial)

| Tool | Notes | Source |
| --- | --- | --- |
| **Typetester** (new + classic) | Side-by-side / WYSIWYG web-font testing; no metric guide claims on fetched pages | https://typetester.org/ · https://classic.typetester.org/ |
| **Wordmark.it** | Preview local installed fonts as wordmarks | https://wordmark.it/ |
| **Blind Text Generator** | Dummy text + basic CSS font controls; not a font comparer | https://www.blindtextgenerator.com/lorem-ipsum |
| **FontFYI Compare** | Side-by-side specimen; FAQ discusses metrics conceptually, UI is specimen-only | https://fontfyi.com/tools/compare/ |
| **Axis-Praxis** | Variable font specimen / axes playground | https://www.axis-praxis.org/ |
| **Samsa** | Variable font **inspector** (axes, glyphs, MVAR, etc.) — technical VF analysis, not metric-line compare | https://www.axis-praxis.org/samsa/ |
| **Dinamo Font Gauntlet** | VF instances, animation, proofs; no metric-line compare | https://fontgauntlet.com/ |
| **Wakamai Fondue** | “What can my font do?” features / CSS / VF reports | https://wakamaifondue.com/ · https://pixelambacht.nl/2026/a-new-wakamai-fondue/ |
| **Font Playground (typedetail)** | VF playground; fetch showed broken template bindings (may be degraded) | https://play.typedetail.com/ |
| **Specimen Builder** | Digital specimen generator (Eleventy); type tester without metric guides | https://typespecimens.xyz/builder/ |
| **Underware Very Able Fonts** | Experimental VF demos, not metric compare | http://very-able-fonts.com/ |
| **Prototypo** | Parametric font design, not metric overlay compare | https://devvv.prototypo.io/ |
| **Fonts In Use** | Use examples / catalog; no metric comparison feature found | https://fontsinuse.com/ |
| **Google Fonts Knowledge** | Educational article on x-height & em square — **not** an interactive compare tool | https://fonts.google.com/knowledge/choosing_type/exploring_x_height_the_em_square |

---

## Tools that are dead / offline / not web UI

| Item | Status | Source |
| --- | --- | --- |
| **mekkablue / Glyphs** | Desktop scripts & Show Vertical Metrics **plugin** (Glyphs app), not a web comparer | https://github.com/mekkablue/Glyphs-Scripts · https://github.com/mekkablue/ShowVerticalMetrics · https://glyphsapp.com/learn/vertical-metrics |
| **FontForge** | Desktop editor with Metrics View; no verified “FontForge online” metrics compare site | (desktop; Glyphs docs list web test sites instead: https://glyphsapp.com/learn/creating-a-variable-font) |
| **fdiff / fontTools diff** | CLI OpenType table diffs, not visual | https://github.com/source-foundry/fdiff |
| **FontBakery** | CLI QA; development shifted toward Fontspector | https://typedrawers.com/discussion/5444/what-s-happening-with-fontbakery-is-fontspector-the-future |
| **Type Continuum** | Search hit was a foundry listing on Fonts In Use, not a metrics tool | https://fontsinuse.com/foundry/3192/space-type-continuum |
| **site:reddit.com …** (query 8) | WebSearch returned **no results** for that exact query | — |
| **HN (query 9)** | Discussion of x-height-matched compare principles (e.g. Interface vs Roboto), not a hosted tool | https://news.ycombinator.com/item?id=15083231 |

---

## Query log (all 12 run)

1. `"x-height line" OR "cap height line" font comparison OR overlay` → FontsDiff, BaseMax inspector, webfont-test  
2. `"metric lines" fonts OR "typography metrics" overlay tool` → Ultimate Design Tools, BaseMax, Saewitz debugger  
3. `font specimen generator metrics lines baseline` → Font Anatomy, Specimen Builder, BaseMax  
4. `"compare fonts" (baseline OR "x-height" OR "cap height") online` → webfont-test, FontsDiff, TypeSmith, FontFYI, Pallasart  
5. `"font overlay" compare OR "ghosting" fonts comparison` → Actondon overlay tool  
6. `typetester.com OR wordmark.it OR blindtextgenerator font metrics` → specimen-only (no metric overlays)  
7. `"Google Fonts" compare metrics OR knowledge "x-height"` → Knowledge article + FontsDiff + Capsize metrics package  
8. `site:reddit.com font metrics comparison tool OR x-height compare` → **no results**  
9. `site:news.ycombinator.com font metrics OR x-height compare` → conceptual HN threads  
10. `"font diff" OR "diff fonts" metrics OR metrics viewer` → fdiff CLI, FontsDiff, FontDiff.com, amagi viewer  
11. `mekkablue OR glyphsapp metrics comparison (web tools related)` → Glyphs desktop only; Glyphs article recommends Wakamai / Font Gauntlet / Axis-Praxis / Samsa / FontDrop for web testing  
12. `"fontspector" OR "fontbakery" metrics report online` → Fontspector WASM at fonttools.github.io/fontspector  

---

## Implications for this project

- The rarest combo is **multi-font visual compare + shared metric guide rails**. webfont|test is the clearest historical precedent for draggable guides; FontsDiff is the strongest modern Google Fonts side-by-side with height indicators.
- Many “metrics” tools are **inspectors** (one font, tables or canvas guides) rather than **comparers**.
- Overlay/ghosting tools (Font Style Matcher, Actondon) solve optical matching without drawing x-height/cap lines.
- Desktop Glyphs/mekkablue tooling remains richer for vertical metrics than the open web.
