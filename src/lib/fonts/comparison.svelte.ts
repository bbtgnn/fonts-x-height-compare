import { parseComparisonSearch, toComparisonSearch } from './url-state';
import { resolvedSize, formatPx } from './size-matcher';
import { ensureGoogleCss, loadFont } from './font-runtime';
import type { InlineDrawFont } from './inline-canvas';
import type { ComparisonColumn, MetricsState, MetricsOk } from './types';

const MAX_COLUMNS = 6;

export type ComparisonDeps = {
	loadFont: typeof loadFont;
	ensureGoogleCss: typeof ensureGoogleCss;
};

function newId(): string {
	return crypto.randomUUID();
}

export function createComparison(initialSearch = '', deps?: Partial<ComparisonDeps>) {
	const resolved: ComparisonDeps = {
		loadFont,
		ensureGoogleCss,
		...deps
	};

	const snap = parseComparisonSearch(initialSearch);

	let columns = $state<ComparisonColumn[]>(
		snap.columns.map((c) => ({ id: newId(), family: c.family, fontId: c.fontId }))
	);
	let baseId = $state(columns[snap.baseIndex]?.id ?? columns[0]!.id);
	let previewText = $state(snap.previewText);
	let ladderSizes = $state(snap.ladderSizes);
	let inlineStep = $state(snap.inlineStep);
	let metricsByFontId = $state<Record<string, MetricsState>>({});
	let drawByFontId = $state<Record<string, InlineDrawFont>>({});
	let correctionEnabled = $state(true);

	const baseColumn = $derived(columns.find((c) => c.id === baseId) ?? columns[0]!);
	const baseMetrics = $derived(metricsByFontId[baseColumn.fontId]);

	function matchedSizeFor(fontId: string, baseSize: number): number | null {
		const base = metricsByFontId[baseColumn.fontId];
		const target = metricsByFontId[fontId];
		if (base?.status !== 'ok' || target?.status !== 'ok') return null;
		return resolvedSize(baseSize, base.ratio, target.ratio, {
			correctionEnabled,
			isBase: fontId === baseColumn.fontId
		});
	}

	function formatMatched(fontId: string, baseSize: number): string | null {
		const n = matchedSizeFor(fontId, baseSize);
		return n == null ? null : formatPx(n);
	}

	async function ensureColumnMetrics(col: ComparisonColumn) {
		resolved.ensureGoogleCss(col.family);
		const current = metricsByFontId[col.fontId];
		if (current?.status === 'ok' || current?.status === 'loading' || current?.status === 'error')
			return;
		metricsByFontId = { ...metricsByFontId, [col.fontId]: { status: 'loading' } };
		try {
			const loaded = await resolved.loadFont(col.fontId);
			metricsByFontId = { ...metricsByFontId, [col.fontId]: loaded.metrics };
			drawByFontId = { ...drawByFontId, [col.fontId]: loaded.draw };
		} catch (e) {
			metricsByFontId = {
				...metricsByFontId,
				[col.fontId]: {
					status: 'error',
					message: e instanceof Error ? e.message : 'Failed to load metrics'
				}
			};
		}
	}

	async function ensureAllMetrics() {
		await Promise.all(columns.map((c) => ensureColumnMetrics(c)));
	}

	function setBase(id: string) {
		if (columns.some((c) => c.id === id)) baseId = id;
	}

	function addColumn() {
		if (columns.length >= MAX_COLUMNS) return;
		columns = [...columns, { id: newId(), family: 'Open Sans', fontId: 'open-sans' }];
	}

	function removeColumn(id: string) {
		if (columns.length <= 2) return;
		const next = columns.filter((c) => c.id !== id);
		columns = next;
		if (!next.some((c) => c.id === baseId)) baseId = next[0]!.id;
	}

	function updateColumnFont(id: string, family: string, fontId: string) {
		columns = columns.map((c) => (c.id === id ? { ...c, family, fontId } : c));
	}

	function toSearch(): string {
		const baseIndex = Math.max(
			0,
			columns.findIndex((c) => c.id === baseId)
		);
		return toComparisonSearch({
			columns: columns.map(({ family, fontId }) => ({ family, fontId })),
			baseIndex,
			previewText,
			ladderSizes,
			inlineStep
		});
	}

	function drawFontFor(fontId: string) {
		return drawByFontId[fontId] ?? null;
	}

	return {
		get columns() {
			return columns;
		},
		get baseId() {
			return baseId;
		},
		get previewText() {
			return previewText;
		},
		set previewText(v: string) {
			previewText = v;
		},
		get ladderSizes() {
			return ladderSizes;
		},
		get inlineStep() {
			return inlineStep;
		},
		get metricsByFontId() {
			return metricsByFontId;
		},
		get baseMetrics() {
			return baseMetrics;
		},
		get canAdd() {
			return columns.length < MAX_COLUMNS;
		},
		get correctionEnabled() {
			return correctionEnabled;
		},
		set correctionEnabled(v: boolean) {
			correctionEnabled = v;
		},
		matchedSizeFor,
		formatMatched,
		setBase,
		addColumn,
		removeColumn,
		updateColumnFont,
		ensureAllMetrics,
		ensureColumnMetrics,
		drawFontFor,
		toSearch,
		MAX_COLUMNS
	};
}
