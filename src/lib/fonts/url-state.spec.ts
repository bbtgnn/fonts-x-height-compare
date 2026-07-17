// src/lib/fonts/url-state.spec.ts
import { describe, it, expect } from 'vitest';
import { DEFAULT_SNAPSHOT, parseComparisonSearch, toComparisonSearch } from './url-state';

describe('url-state', () => {
	it('round-trips a full snapshot', () => {
		const snap = {
			columns: [
				{ family: 'Inter', fontId: 'inter' },
				{ family: 'Roboto', fontId: 'roboto' }
			],
			baseIndex: 1,
			previewText: 'Hello',
			ladderSizes: [12, 16, 24],
			inlineStep: 16
		};
		const encoded = toComparisonSearch(snap);
		expect(parseComparisonSearch(encoded)).toEqual(snap);
	});

	it('returns defaults for empty/invalid input', () => {
		expect(parseComparisonSearch('')).toEqual(DEFAULT_SNAPSHOT);
		expect(parseComparisonSearch('?fonts=&base=99&ladder=nope')).toMatchObject({
			columns: DEFAULT_SNAPSHOT.columns,
			baseIndex: 0
		});
	});

	it('clamps base index into range', () => {
		const parsed = parseComparisonSearch('?fonts=Inter,Roboto&base=9');
		expect(parsed.baseIndex).toBe(0);
	});
});
