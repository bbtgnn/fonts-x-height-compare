# Inline compare ladder tabs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the single-size inline compare block with a tabbed preview: **Columns** (existing size ladder) and **Inline** (same ladder sizes, each row a multi-font span line).

**Architecture:** Add shadcn Tabs around the preview area. Keep `SizeLadder` as the Columns tab. Evolve `InlineCompare` into an inline ladder that iterates `ladderSizes` (same matched-size formula). Drop the single `inlineStep` UI; keep URL `inline` parse for backward compatibility but stop using it for display.

**Tech Stack:** Existing SvelteKit + Svelte 5 runes + Tailwind + shadcn-svelte (`tabs`), vitest for any pure helpers (none expected).

## Global Constraints

- Package manager: **bun**
- Svelte 5 **runes** only
- shadcn aliases: `$lib/shadcn/components/ui`
- Ladder sizes stay the comparison state’s `ladderSizes` (default `12, 16, 24, 32, 48`)
- Matched sizes still via `formatMatched(fontId, baseSize)` → 1 decimal px
- Regular weight only (`font-weight: 400`)
- Per-column loading/error: Columns tab already handles this; Inline tab shows a row-level note when base metrics error, and still renders spans (inherit/`—`) when a font’s metrics are missing — same tolerance as current `InlineCompare`
- Do not change font matching, catalog, or loader
- Branch: work on current `feat/fonts-x-height-compare` (or a follow-up branch if already merged)

---

## File structure

| Path | Responsibility |
| --- | --- |
| `$lib/shadcn/components/ui/tabs/*` | shadcn Tabs primitives (CLI add) |
| `src/lib/components/InlineCompare.svelte` | Inline **ladder**: one multi-span line per ladder size |
| `src/lib/components/PreviewTabs.svelte` | Tabs shell: Columns ↔ Inline; hosts SizeLadder + InlineCompare |
| `src/routes/+page.svelte` | Swap separate SizeLadder + InlineCompare for PreviewTabs |
| `docs/superpowers/specs/2026-07-17-fonts-x-height-compare-design.md` | Update UI § to match tabs + inline ladder (doc sync) |

No changes to `comparison.svelte.ts` / `url-state.ts` required for the feature to work (`inlineStep` may remain unused by UI).

---

### Task 1: Add shadcn Tabs

**Files:**
- Create: `src/lib/shadcn/components/ui/tabs/**` via CLI

**Interfaces:**
- Produces: `Tabs`, `Tabs.List`, `Tabs.Trigger`, `Tabs.Content` (or whatever export names the CLI generates — verify `index.ts`)

- [ ] **Step 1: Add the component**

```bash
bun x shadcn-svelte@latest add tabs -y
```

- [ ] **Step 2: Verify exports**

Confirm files exist under `src/lib/shadcn/components/ui/tabs/` and note the exact import path (e.g. `$lib/shadcn/components/ui/tabs/index.js`).

- [ ] **Step 3: Commit**

```bash
git add src/lib/shadcn/components/ui/tabs package.json bun.lock
git commit -m "chore: add shadcn tabs component"
```

---

### Task 2: Inline compare as a size ladder

**Files:**
- Modify: `src/lib/components/InlineCompare.svelte`

**Interfaces:**
- Consumes: `columns: ComparisonColumn[]`, `ladderSizes: number[]`, `previewText: string`, `formatMatched: (fontId: string, baseSize: number) => string | null`, `baseMetrics?: MetricsState` (optional; for base-error banner)
- Produces: UI only — one row per ladder size
- Removes prop: `inlineStep` (no longer used)

- [ ] **Step 1: Rewrite InlineCompare.svelte**

Replace the component with:

```svelte
<script lang="ts">
	import type { ComparisonColumn, MetricsState } from '$lib/fonts/types';

	let {
		columns,
		ladderSizes,
		previewText,
		formatMatched,
		baseMetrics
	}: {
		columns: ComparisonColumn[];
		ladderSizes: number[];
		previewText: string;
		formatMatched: (fontId: string, baseSize: number) => string | null;
		baseMetrics?: MetricsState;
	} = $props();
</script>

<section class="flex flex-col gap-4">
	{#if baseMetrics?.status === 'error'}
		<p class="text-destructive text-sm">Base metrics unavailable</p>
	{:else}
		{#each ladderSizes as size (size)}
			<div class="flex flex-col gap-1 border border-border p-3">
				<div class="text-muted-foreground text-xs tabular-nums">{size}px base</div>
				<p class="leading-relaxed">
					{#each columns as col, i (col.id)}
						{#if i > 0}<span class="text-muted-foreground"> · </span>{/if}
						<span
							style="font-family: '{col.family}', sans-serif; font-size: {formatMatched(
								col.fontId,
								size
							) ?? 'inherit'}; font-weight: 400;"
						>
							{previewText}
						</span>
					{/each}
				</p>
				<div class="text-muted-foreground flex flex-wrap gap-x-3 gap-y-1 text-xs">
					{#each columns as col (col.id)}
						<span>{col.family}: {formatMatched(col.fontId, size) ?? '—'}</span>
					{/each}
				</div>
			</div>
		{/each}
	{/if}
</section>
```

- [ ] **Step 2: Run svelte-autofixer** on `InlineCompare.svelte` (Svelte MCP, desired version 5) until clean.

- [ ] **Step 3: Commit**

```bash
git add src/lib/components/InlineCompare.svelte
git commit -m "feat: show inline compare as a full size ladder"
```

---

### Task 3: Preview tabs shell + page wiring

**Files:**
- Create: `src/lib/components/PreviewTabs.svelte`
- Modify: `src/routes/+page.svelte`

**Interfaces:**
- Consumes: same props SizeLadder + InlineCompare need (columns, baseId, ladderSizes, previewText, formatMatched, metricsByFontId)
- Produces: Tabbed UI; default tab **Columns**
- Tab values: `"columns"` | `"inline"` (local `$state` only — not URL-persisted in this plan)

- [ ] **Step 1: Create PreviewTabs.svelte**

```svelte
<script lang="ts">
	import InlineCompare from '$lib/components/InlineCompare.svelte';
	import SizeLadder from '$lib/components/SizeLadder.svelte';
	import type { ComparisonColumn, MetricsState } from '$lib/fonts/types';
	import * as Tabs from '$lib/shadcn/components/ui/tabs/index.js';

	let {
		columns,
		baseId,
		ladderSizes,
		previewText,
		formatMatched,
		metricsByFontId
	}: {
		columns: ComparisonColumn[];
		baseId: string;
		ladderSizes: number[];
		previewText: string;
		formatMatched: (fontId: string, baseSize: number) => string | null;
		metricsByFontId: Record<string, MetricsState>;
	} = $props();

	let tab = $state('columns');

	const baseColumn = $derived(columns.find((c) => c.id === baseId) ?? columns[0]);
	const baseMetrics = $derived(baseColumn ? metricsByFontId[baseColumn.fontId] : undefined);
</script>

<Tabs.Root bind:value={tab}>
	<Tabs.List>
		<Tabs.Trigger value="columns">Columns</Tabs.Trigger>
		<Tabs.Trigger value="inline">Inline</Tabs.Trigger>
	</Tabs.List>
	<Tabs.Content value="columns" class="mt-4">
		<SizeLadder
			{columns}
			{baseId}
			{ladderSizes}
			{previewText}
			{formatMatched}
			{metricsByFontId}
		/>
	</Tabs.Content>
	<Tabs.Content value="inline" class="mt-4">
		<InlineCompare
			{columns}
			{ladderSizes}
			{previewText}
			{formatMatched}
			{baseMetrics}
		/>
	</Tabs.Content>
</Tabs.Root>
```

If the generated Tabs API uses different names (`Tabs.Root` vs default export), adjust imports to match `index.ts` — do not invent APIs.

Remove the duplicate `<h2>Size ladder</h2>` from inside `SizeLadder` **or** leave it (tab already labels the mode). Prefer removing the SizeLadder section heading so the tab is the only mode label:

In `SizeLadder.svelte`, delete:

```svelte
<h2 class="text-sm font-medium">Size ladder</h2>
```

- [ ] **Step 2: Wire +page.svelte**

Replace the `SizeLadder` + `InlineCompare` block with:

```svelte
	<PreviewTabs
		columns={comparison.columns}
		baseId={comparison.baseId}
		ladderSizes={comparison.ladderSizes}
		previewText={comparison.previewText}
		formatMatched={comparison.formatMatched}
		metricsByFontId={comparison.metricsByFontId}
	/>
```

Update imports: add `PreviewTabs`, remove direct `SizeLadder` / `InlineCompare` imports.

- [ ] **Step 3: Autofixer + check**

Run svelte-autofixer on `PreviewTabs.svelte`, `SizeLadder.svelte`, `+page.svelte`.

```bash
bun run check
bun run test:unit -- --run --project server
```

Expected: 0 svelte-check errors; server unit tests still pass (no URL/state test changes required).

- [ ] **Step 4: Manual verify**

```bash
bun run dev
```

1. Default tab **Columns** — existing grid ladder works  
2. Switch to **Inline** — five rows (12…48), each with multi-font spans + size labels  
3. Change preview text / base font — both tabs update  
4. Add a third font — Inline rows include the new span  

- [ ] **Step 5: Commit**

```bash
git add src/lib/components/PreviewTabs.svelte src/lib/components/SizeLadder.svelte src/routes/+page.svelte
git commit -m "feat: tab between column ladder and inline ladder"
```

---

### Task 4: Spec doc sync

**Files:**
- Modify: `docs/superpowers/specs/2026-07-17-fonts-x-height-compare-design.md`

**Interfaces:** None (docs only)

- [ ] **Step 1: Update UI & layout section**

Replace items 2 and 4 (and any `inlineStep` UI notes) so they read:

```markdown
2. **Preview tabs** — toggle **Columns** vs **Inline**:
   - **Columns:** size ladder grid (one cell per font per ladder size)
   - **Inline:** size ladder of multi-span lines (one row per ladder size; each row mixes all fonts at matched sizes)
3. **Columns (headers)** — searchable Combobox, Set as base, Remove (if more than 2)…
```

In Defaults / Data flow: note that `inlineStep` / URL `inline` remain for backward-compatible parsing but are **not** used by the UI (both tabs use the full `ladderSizes` list).

- [ ] **Step 2: Commit**

```bash
git add docs/superpowers/specs/2026-07-17-fonts-x-height-compare-design.md
git commit -m "docs: update design for inline ladder tabs"
```

---

## Spec coverage checklist

| Requirement | Task |
| --- | --- |
| Tab between column ladder and inline | 1, 3 |
| Inline shown at every ladder size | 2 |
| Same matched sizes / preview text / base | 2, 3 |
| shadcn Tabs | 1 |
| Design doc matches behavior | 4 |
| Matching / URL fonts / catalog unchanged | — (no tasks) |

---

## Out of scope

- Persisting active tab in the URL
- Removing `inlineStep` from `url-state` / `ComparisonSnapshot` (leave for compat)
- Redesigning column headers or toolbar
