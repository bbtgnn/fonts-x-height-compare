# Synthesis: Websites that compare font metrics

**Date:** 2026-07-19  
**Method:** Three parallel research agents + parent verification (WebSearch with advanced operators + WebFetch of primary pages)

**Detailed agent reports:**

- [`2026-07-19-font-metrics-comparison-tools.md`](./2026-07-19-font-metrics-comparison-tools.md) — multi-font metrics comparison inventory
- [`2026-07-19-font-metric-overlay-tools.md`](./2026-07-19-font-metric-overlay-tools.md) — visual metric overlays / guides
- [`font-metrics-comparison-tools.md`](./font-metrics-comparison-tools.md) — niche / OS/2 / academic / upload tools

---

## Verdict

**Yes — several websites exist**, but they solve different slices of “compare font metrics.”

**No perfect match** was found that combines all of:

1. Arbitrary multi-font TTF/OTF/WOFF upload  
2. Side-by-side **normalized** vertical-metrics dashboard (x-height, cap height, typo/win/hhea ascenders & descenders, UPM)  
3. Shared visual metric guides (baseline / x-height / cap / ascender / descender)

That gap is relevant to this repo’s product direction (x-height–matched sizes + visual proof).

---

## Best websites (by job)

### A. Multi-font visual proportion compare (closest product UX)

| Tool | URL | What you get | Limits |
| --- | --- | --- | --- |
| **FontsDiff** | https://fontsdiff.com/ | Up to 5 Google Fonts cards with Cap-Height, X-Height, Text-Height, Line-Height indicators | Google Fonts only; no file upload |
| **webfont\|test** | https://webfont-test.com/ | Up to 3 fonts; **draggable** baseline / x-height / cap / ascender / descender lines | Optical guides, not OS/2 table dump |
| **FontDiff** | https://fontdiff.com/compare/ | Pair pages with live preview + **numeric** x-Height & Cap Height (UPM units) | UPM not always shown next to raw units (can mislead across UPMs); marketing heavier than table depth |
| **xheightable** | https://xheightable.com/ | Pair fonts by documented **x-height %** (of cap); optically size-matched specimens | Curated ~100 fonts (Google / Adobe / Fontshare); no upload |

### B. Single-font metrics inspectors (open two tabs to “compare”)

| Tool | URL | Metrics |
| --- | --- | --- |
| **Mass-Driver Overview** | https://workshop.mass-driver.com/overview | UPM, x Height, Cap Height, TypoAscender, TypoDescender |
| **JAD Font Metrics Analyser** | https://jadapps.app/font-tools/font-metrics-analyzer | UPM, hhea / OS/2 typo / win, x-height, cap-height → JSON + CSS line-height |
| **Ultimate Design Tools Inspector** | https://ultimatedesigntools.com/tools/font-metrics-inspector/ | Ascent, descent, x-height, cap-height, UPM, axes; glyph overlays |
| **FontDrop!** | https://fontdrop.info/ | Full Data tab (incl. OS/2); Compare = glyph-set diff, not vertical metrics |
| **opentype.js Font Inspector** | https://opentype.js.org/font-inspector.html | Raw `head` / `hhea` / `OS/2` tables |
| **Capsize** | https://seek-oss.github.io/capsize/ | CapHeight, ascent, descent, lineGap, unitsPerEm, xHeight → trim CSS |
| **Local Font Inspector** | https://en.ud5.com/tool/local-font-inspector | Canvas-measured baseline / x-height / cap / asc / desc for system fonts |

### C. Upload + metrics + some compare

| Tool | URL | Notes |
| --- | --- | --- |
| **Font Anatomy** | https://arcade.pirillo.com/font-anatomy.html | Metrics / Vert. Metrics / Tables + **Compare** second font |
| **Font Style Matcher** | https://meowni.ca/font-style-matcher/ | Overlay fallback vs webfont; tune size/spacing to match x-height/width (FOUC) |
| **Actondon Font Overlay** | https://actondon.com/tools/font-comparison | 2–3 font glyph ghosting with alignment modes |

### D. Academic / catalog exploration

| Tool | URL | Notes |
| --- | --- | --- |
| **Anatomy of a Thousand Typefaces** | https://useratio.com/the-anatomy-of-a-thousand-typefaces | Explore Google Fonts by measured traits (incl. x-height) |
| **Typotheque Compare** | e.g. https://www.typotheque.com/fonts/compare/196 | Foundry x-height % / width vs Helvetica·Times |

### E. Not websites (but true multi-font metrics tables)

| Tool | URL | Notes |
| --- | --- | --- |
| **go-type-metrics** | https://github.com/BaseMax/go-type-metrics | CLI `-compare` side-by-side UPM / asc / desc / x / cap |
| **FontTableViewer** | https://glyphs.uber.space/tools/fonttableviewer | macOS app: column-compare OT tables + vertical metrics HTML |

---

## Dead ends (look like metrics compare, aren’t)

- **Typetester**, **FontFYI Compare**, **Wordmark.it** — specimen / text compare only  
- **Wakamai Fondue**, **Dinamo Font Gauntlet**, **Samsa**, **Axis-Praxis** — features / VF / proofing, not vertical-metrics dashboards  
- **FontDrop Compare** — glyph inventory diff, not x-height/ascender compare  
- **googlefonts/fontdiff** — CLI PDF glyph-diff of two font *versions*, not a metrics website  
- Most HN/Reddit threads discuss *why* to match x-heights, not a hosted tool

---

## Search angles used (sample)

Advanced / multi-keyword patterns included:

- `"compare font metrics"` / `"x-height" compare fonts` / `intitle:"font metrics"`
- `"unitsPerEm"` OR `sTypoAscender` OR `sxHeight` tool OR viewer
- `site:github.com` / `site:observablehq.com` / `site:news.ycombinator.com`
- Known-tool sweeps: FontDrop, Wakamai Fondue, Font Gauntlet, Capsize, Mass-Driver

---

## Implication for this project

Existing tools cover **either** visual guides **or** numeric tables **or** x-height pairing catalogs — rarely all three with multi-font Google Fonts + matched sizing. Closest precedents for this app’s UX: **FontsDiff** + **webfont|test** (visual) and **xheightable** / **FontDiff** (numeric x/cap). The open gap is multi-font **normalized** metrics + **matched px sizes** + shared guide rails.
