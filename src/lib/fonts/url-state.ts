// src/lib/fonts/url-state.ts
import type { ComparisonSnapshot } from './types';

export const DEFAULT_SNAPSHOT: ComparisonSnapshot = {
	columns: [
		{ family: 'Inter', fontId: 'inter' },
		{ family: 'Roboto', fontId: 'roboto' }
	],
	baseIndex: 0,
	previewText: 'The quick brown fox jumps over the lazy dog',
	ladderSizes: [12, 16, 24, 32, 48],
	inlineStep: 16
};

export function toComparisonSearch(snapshot: ComparisonSnapshot): string {
	const params = new URLSearchParams();
	params.set('fonts', snapshot.columns.map((c) => c.family).join(','));
	params.set('ids', snapshot.columns.map((c) => c.fontId).join(','));
	params.set('base', String(snapshot.baseIndex));
	params.set('text', snapshot.previewText);
	params.set('ladder', snapshot.ladderSizes.join(','));
	params.set('inline', String(snapshot.inlineStep));
	return `?${params.toString()}`;
}

export function parseComparisonSearch(search: string): ComparisonSnapshot {
	const q = search.startsWith('?') ? search.slice(1) : search;
	const params = new URLSearchParams(q);

	const families = (params.get('fonts') ?? '')
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);
	const ids = (params.get('ids') ?? '')
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);

	let columns = DEFAULT_SNAPSHOT.columns;
	if (families.length >= 2) {
		columns = families.slice(0, 6).map((family, i) => ({
			family,
			fontId: ids[i] ?? family.toLowerCase().replace(/\s+/g, '-')
		}));
	}

	let baseIndex = Number.parseInt(params.get('base') ?? '0', 10);
	if (!Number.isFinite(baseIndex) || baseIndex < 0 || baseIndex >= columns.length) {
		baseIndex = 0;
	}

	const previewText = params.get('text')?.trim() || DEFAULT_SNAPSHOT.previewText;

	const ladderRaw = params.get('ladder');
	let ladderSizes = DEFAULT_SNAPSHOT.ladderSizes;
	if (ladderRaw) {
		const parsed = ladderRaw
			.split(',')
			.map((s) => Number.parseFloat(s))
			.filter((n) => Number.isFinite(n) && n > 0);
		if (parsed.length > 0) ladderSizes = parsed;
	}

	let inlineStep = Number.parseFloat(params.get('inline') ?? '');
	if (!Number.isFinite(inlineStep) || inlineStep <= 0) {
		inlineStep = ladderSizes.includes(16) ? 16 : ladderSizes[0]!;
	}

	return { columns, baseIndex, previewText, ladderSizes, inlineStep };
}
