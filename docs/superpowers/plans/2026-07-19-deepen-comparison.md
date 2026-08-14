# Deepen createComparison Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deepen the **comparison** module so metrics loading and URL sync live behind one **interface** — `+page.svelte` stops owning lifecycle glue.

**Architecture:** `createComparison` already owns columns, correction, matching, and font-runtime loads. Extend it with an explicit `bind()` that uses `$effect.root` to (1) auto-`ensureColumnMetrics` when columns change and (2) debounce `history.replaceState` via an injectable `replaceUrl`. Keep `size-matcher.ts` as an internal helper (deletion test fails as a standalone deep module — leave it). Do **not** build `ladderRows`/`inlineRows` here (that belongs to the next candidate: inline paint pipeline).

**Tech Stack:** TypeScript, Svelte 5 runes (`.svelte.ts`), Vitest, bun

## Global Constraints

- Package manager: bun
- Correction stays session-only, default on, not in URL (spec `docs/superpowers/specs/2026-07-19-correction-toggle-design.md`)
- Font-runtime remains the only loader; comparison keeps using `loadFont` / `drawFontFor`
- Inject `replaceUrl` and `debounceMs` for tests (local-substitutable) — no fake timers required if debounceMs=0
- `$effect` for bind lifecycle must use `$effect.root` so it works when called from `onMount` / tests
- After `.svelte` edits: Svelte MCP `svelte-autofixer` until clean
- Update `CONTEXT.md` with **Comparison** term
- Do not invent ladderRows/inlineRows in this plan

---

## File structure

| File | Responsibility |
| --- | --- |
| `src/lib/fonts/comparison.svelte.ts` | Deep comparison module + `bind()` |
| `src/lib/fonts/comparison.spec.ts` | Matching policy + bind lifecycle tests |
| `src/routes/+page.svelte` | UI only — call `bind()` once, no URL/metrics effects |
| `CONTEXT.md` | Glossary: Comparison |
| `src/lib/fonts/size-matcher.ts` | Unchanged (internal helper) |

---

### Task 1: Matching policy tests at the comparison seam

**Files:**
- Modify: `src/lib/fonts/comparison.spec.ts`

**Interfaces:**
- Consumes: existing `createComparison` + `ComparisonDeps`
- Produces: tests that lock `matchedSizeFor` / `formatMatched` / correction behavior

- [ ] **Step 1: Write the failing tests** (extend `comparison.spec.ts`)

```ts
function okMetrics(ratio: number) {
	return {
		status: 'ok' as const,
		ratio,
		source: 'os2' as const,
		ascenderRatio: 0.8,
		descenderRatio: -0.2,
		capHeightRatio: 0.7
	};
}

function drawFor(fontId: string) {
	return { fontId, getAdvanceWidth: () => 1, draw: () => {} };
}

describe('createComparison matching', () => {
	it('matchedSizeFor returns null until both fonts have ok metrics', async () => {
		const loadFont = vi.fn(async (fontId: string) => ({
			metrics: okMetrics(fontId === 'inter' ? 0.5 : 0.25),
			draw: drawFor(fontId)
		}));
		const cmp = createComparison('', {
			loadFont,
			ensureGoogleCss: () => {}
		});
		expect(cmp.matchedSizeFor('roboto', 16)).toBeNull();
		await cmp.ensureColumnMetrics(cmp.columns[0]!);
		expect(cmp.matchedSizeFor('roboto', 16)).toBeNull();
		await cmp.ensureColumnMetrics(cmp.columns[1]!);
		expect(cmp.matchedSizeFor('inter', 16)).toBe(16);
		expect(cmp.matchedSizeFor('roboto', 16)).toBe(32);
	});

	it('correction off returns base px for every column once metrics are ok', async () => {
		const loadFont = vi.fn(async (fontId: string) => ({
			metrics: okMetrics(fontId === 'inter' ? 0.5 : 0.25),
			draw: drawFor(fontId)
		}));
		const cmp = createComparison('', {
			loadFont,
			ensureGoogleCss: () => {}
		});
		await cmp.ensureAllMetrics();
		cmp.correctionEnabled = false;
		expect(cmp.matchedSizeFor('roboto', 16)).toBe(16);
		expect(cmp.formatMatched('roboto', 16)).toBe('16.0px');
	});
});
```

- [ ] **Step 2: Run tests**

Run: `bun run test:unit -- --run src/lib/fonts/comparison.spec.ts`

Expected: PASS if current `matchedSizeFor` already implements this (they document the seam). If any fail, fix `matchedSizeFor` minimally to match the correction-toggle spec.

- [ ] **Step 3: Commit**

```bash
git add src/lib/fonts/comparison.spec.ts
git commit -m "$(cat <<'EOF'
test: lock comparison matching and correction at the seam

EOF
)"
```

---

### Task 2: Add `bind()` — auto-load metrics + URL sync

**Files:**
- Modify: `src/lib/fonts/comparison.svelte.ts`
- Modify: `src/lib/fonts/comparison.spec.ts`
- Modify: `CONTEXT.md`

**Interfaces:**
- Consumes: `$effect.root`, `$effect` from Svelte runes (available in `.svelte.ts`)
- Produces:

```ts
export type ComparisonBindOptions = {
	/** Called with `toSearch()` output after debounce. Default: history.replaceState when available. */
	replaceUrl?: (search: string) => void;
	debounceMs?: number;
};

// on createComparison return value:
bind(opts?: ComparisonBindOptions): () => void;
```

Semantics:
1. `bind()` creates `$effect.root` with two effects:
   - **Metrics:** read `columns` (and each `family`/`fontId`); call `ensureColumnMetrics` for each column.
   - **URL:** read `columns`, `baseId`, `previewText`, `ladderSizes`, `inlineStep`; debounce; call `replaceUrl(toSearch())`.
2. Returns destroy function from `$effect.root`.
3. Default `replaceUrl`: if `typeof history !== 'undefined'`, `history.replaceState(null, '', search)`; else no-op.
4. Default `debounceMs`: `150`.
5. Keep public `ensureColumnMetrics` / `ensureAllMetrics` for tests and one-shot use.
6. Do **not** remove `toSearch`.

- [ ] **Step 1: Write failing bind tests**

```ts
describe('createComparison.bind', () => {
	it('auto-loads metrics when bound and cleans up', async () => {
		const loadFont = vi.fn(async (fontId: string) => ({
			metrics: okMetrics(0.5),
			draw: drawFor(fontId)
		}));
		const cmp = createComparison('', {
			loadFont,
			ensureGoogleCss: () => {}
		});
		const destroy = cmp.bind({ debounceMs: 0, replaceUrl: () => {} });
		await vi.waitFor(() => {
			expect(loadFont).toHaveBeenCalled();
		});
		expect(cmp.metricsByFontId['inter']?.status).toBe('ok');
		destroy();
	});

	it('debounced replaceUrl receives toSearch output', async () => {
		const replaceUrl = vi.fn();
		const cmp = createComparison('', {
			loadFont: async (fontId) => ({ metrics: okMetrics(0.5), draw: drawFor(fontId) }),
			ensureGoogleCss: () => {}
		});
		const destroy = cmp.bind({ debounceMs: 0, replaceUrl });
		await vi.waitFor(() => expect(replaceUrl).toHaveBeenCalled());
		const search = replaceUrl.mock.calls.at(-1)![0] as string;
		expect(search.startsWith('?')).toBe(true);
		expect(search).toContain('fonts=');
		cmp.previewText = 'abc';
		await vi.waitFor(() => {
			expect(replaceUrl.mock.calls.some((c) => String(c[0]).includes('text=abc'))).toBe(true);
		});
		destroy();
	});
});
```

- [ ] **Step 2: Run — expect FAIL** (`bind` missing)

Run: `bun run test:unit -- --run src/lib/fonts/comparison.spec.ts`

- [ ] **Step 3: Implement `bind` in `comparison.svelte.ts`**

```ts
function bind(opts?: ComparisonBindOptions): () => void {
	const replaceUrl =
		opts?.replaceUrl ??
		((search: string) => {
			if (typeof history !== 'undefined') history.replaceState(null, '', search);
		});
	const debounceMs = opts?.debounceMs ?? 150;

	return $effect.root(() => {
		$effect(() => {
			for (const col of columns) {
				void ensureColumnMetrics(col);
			}
		});

		$effect(() => {
			const search = toSearch();
			columns;
			baseId;
			previewText;
			ladderSizes;
			inlineStep;
			let timer: ReturnType<typeof setTimeout> | undefined = setTimeout(() => {
				replaceUrl(search);
			}, debounceMs);
			return () => clearTimeout(timer);
		});
	});
}
```

Add `bind` to the returned object. Fix the existing `baseId` init warning while here:

```ts
const initialColumns = snap.columns.map((c) => ({
	id: newId(),
	family: c.family,
	fontId: c.fontId
}));
let columns = $state<ComparisonColumn[]>(initialColumns);
let baseId = $state(initialColumns[snap.baseIndex]?.id ?? initialColumns[0]!.id);
```

(Use a non-`$state` local for the initial array so `baseId` does not read `$state` during init.)

- [ ] **Step 4: Update CONTEXT.md**

Add row:

```md
| Comparison | Session module for columns, base, correction, matched sizes, font-runtime loads, URL snapshot sync |
```

- [ ] **Step 5: Run tests — expect PASS**

Run: `bun run test:unit -- --run src/lib/fonts/comparison.spec.ts`

- [ ] **Step 6: Commit**

```bash
git add src/lib/fonts/comparison.svelte.ts src/lib/fonts/comparison.spec.ts CONTEXT.md
git commit -m "$(cat <<'EOF'
feat: comparison.bind owns metrics load and URL sync

EOF
)"
```

---

### Task 3: Slim `+page.svelte` to use `bind()`

**Files:**
- Modify: `src/routes/+page.svelte`

**Interfaces:**
- Consumes: `comparison.bind()`
- Produces: page with no metrics `$effect`, no URL `$effect`, no `ensureAllMetrics` `onMount`

- [ ] **Step 1: Rewrite page lifecycle**

Replace the current `onMount` + two `$effect` blocks with:

```svelte
<script lang="ts">
	import { onMount } from 'svelte';
	// ... existing imports ...

	const catalog = catalogJson as FontEntry[];
	const comparison = createComparison(
		typeof window !== 'undefined' ? window.location.search : ''
	);

	const baseColumn = $derived(
		comparison.columns.find((c) => c.id === comparison.baseId) ?? comparison.columns[0]
	);

	onMount(() => comparison.bind());
</script>
```

Keep the rest of the markup unchanged.

- [ ] **Step 2: Svelte autofixer** on `+page.svelte` until clean

- [ ] **Step 3: Verify**

```bash
bun run check
bun run test:unit -- --run src/lib/fonts/
```

Expected: 0 check errors; all font unit tests pass. The `state_referenced_locally` warning on comparison init should be gone.

- [ ] **Step 4: Commit**

```bash
git add src/routes/+page.svelte
git commit -m "$(cat <<'EOF'
refactor: page uses comparison.bind instead of lifecycle glue

EOF
)"
```

---

### Task 4: Hide unused `inlineStep` from the public interface

**Files:**
- Modify: `src/lib/fonts/comparison.svelte.ts`
- Grep: confirm UI never reads `comparison.inlineStep`

**Interfaces:**
- Keep `inlineStep` in snapshot encode/decode (`toSearch` / parse) as URL compat
- Remove `get inlineStep` from the returned public object (internal `let` only)

- [ ] **Step 1: Grep**

```bash
rg "inlineStep" src
```

If only comparison + url-state use it, remove the public getter.

- [ ] **Step 2: Remove public getter; keep internal state + `toSearch` write**

- [ ] **Step 3: Tests + check**

```bash
bun run check
bun run test:unit -- --run src/lib/fonts/comparison.spec.ts
```

- [ ] **Step 4: Commit**

```bash
git add src/lib/fonts/comparison.svelte.ts
git commit -m "$(cat <<'EOF'
refactor: keep inlineStep internal to comparison URL snapshot

EOF
)"
```

---

## Self-review checklist

1. **Spec coverage:** Correction session-only ✓ · matching null-until-ok ✓ · URL sync in module ✓ · metrics auto-load ✓ · no ladderRows (deferred) ✓
2. **Placeholders:** none
3. **Type consistency:** `ComparisonBindOptions`, `bind()` destroy return, `replaceUrl`, `debounceMs` named consistently

## Out of scope (next candidate)

- `paintInlineRow` / collapsing InlineCanvasRow orchestration
- Absorbing `size-matcher.ts` into comparison (leave file; already covered by comparison seam tests)
- Retry-on-error UX for stuck `error` metrics states
