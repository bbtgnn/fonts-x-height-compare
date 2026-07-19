# Correction toggle — Design Spec

**Date:** 2026-07-19  
**Status:** Approved  
**Parent:** [2026-07-17-fonts-x-height-compare-design.md](./2026-07-17-fonts-x-height-compare-design.md)

## Goal

Add a session-only **Correction** toggle so users can compare x-height–matched sizes (default) against uncorrected same-px sizes.

## Decisions

| Topic | Choice |
| --- | --- |
| What “correction” means | Size matching (`matchedSize = baseSize × baseRatio / fontRatio`) |
| Default | **On** (matched sizes) |
| Off behavior | Every column uses the ladder row’s base px |
| Persistence | Session only — not in URL; reload resets to on |
| Scope | Inline canvas, Columns ladder, and size readouts (all via `matchedSizeFor` / `formatMatched`) |
| Metrics / guides | Unchanged |

## Implementation

1. `createComparison`: `correctionEnabled = $state(true)` with getter/setter.
2. `matchedSizeFor`: if correction is off (or column is base), return `baseSize`; else existing `matchSize` path. Still require ok metrics for both fonts.
3. Toolbar: labeled control **“Toggle correction”** (checkbox), bound to that flag.
4. No `url-state` / `ComparisonSnapshot` changes.

## Out of scope

- URL / share persistence
- Metric sanitization toggle (OS/2 vs glyph)
- Separate uncorrected overlay

## Success criteria

1. Default load matches today’s matched sizing.
2. Turning correction off shows all fonts at the same px per ladder row; readouts agree.
3. Turning it back on restores matching.
4. Reload resets the toggle to on; URL query is unaffected.
