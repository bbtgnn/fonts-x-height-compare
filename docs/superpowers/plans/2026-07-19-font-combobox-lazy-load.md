# Font Combobox Lazy Load Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let the Google Fonts combobox load more families as the user scrolls, instead of hard-stopping after the first 50 (letter A).

**Architecture:** Keep filtering/paging in pure `catalog.ts` helpers (TDD-friendly). The combobox tracks a growing `limit`, resets it when search text changes or the popover closes, and bumps it when the list scrolls near the bottom.

**Tech Stack:** Svelte 5 runes, bits-ui Command/Popover, Vitest

## Global Constraints

- Prefer pure functions in `catalog.ts` for slice/limit logic
- Do not render all ~2088 items at once by default; page in steps of 50
- Search must still work and also support load-more when matches exceed the page size
- No new dependencies

---

## File map

| File | Responsibility |
|------|----------------|
| `src/lib/fonts/catalog.ts` | `PAGE_SIZE`, `filterFamilies(..., limit)`, `countMatchingFamilies` |
| `src/lib/fonts/catalog.spec.ts` | Unit tests for paging/limit/count |
| `src/lib/components/FontFamilyCombobox.svelte` | `limit` state, scroll handler, reset on search/close |

---

### Task 1: Catalog paging API (TDD)

**Files:**
- Modify: `src/lib/fonts/catalog.ts`
- Modify: `src/lib/fonts/catalog.spec.ts`

- [x] Write failing tests: empty query respects custom limit; default remains 50; search results respect limit; `countMatchingFamilies` returns full match count
- [x] Run tests — confirm red
- [x] Implement `PAGE_SIZE`, optional `limit` on `filterFamilies`, and `countMatchingFamilies`
- [x] Run tests — confirm green

### Task 2: Combobox scroll-to-load-more

**Files:**
- Modify: `src/lib/components/FontFamilyCombobox.svelte`

- [x] Track `limit` starting at `PAGE_SIZE`
- [x] Reset `limit` when `search` changes or popover closes
- [x] On list scroll near bottom (`scrollTop + clientHeight >= scrollHeight - threshold`), increase `limit` by `PAGE_SIZE` while matches remain
- [x] Run `svelte-autofixer` until clean
- [x] Run catalog unit tests

### Task 3: Verify

- [x] `bun run test` (or vitest catalog/spec) passes
- [x] Manual check: open combobox, scroll past A into B+; type a broad query and scroll if >50 matches
