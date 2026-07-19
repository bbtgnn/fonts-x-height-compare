// src/lib/fonts/catalog.spec.ts
import { describe, it, expect } from 'vitest';
import {
	PAGE_SIZE,
	countMatchingFamilies,
	filterFamilies,
	findByFamily
} from './catalog';
import type { FontEntry } from './types';

const sample: FontEntry[] = [
	{ family: 'Inter', id: 'inter' },
	{ family: 'Roboto', id: 'roboto' },
	{ family: 'Open Sans', id: 'open-sans' }
];

function manyEntries(n: number): FontEntry[] {
	return Array.from({ length: n }, (_, i) => ({
		family: `Font ${String(i).padStart(3, '0')}`,
		id: `font-${i}`
	}));
}

describe('filterFamilies', () => {
	it('filters case-insensitively by substring', () => {
		expect(filterFamilies(sample, 'rob')).toEqual([{ family: 'Roboto', id: 'roboto' }]);
	});

	it('returns first PAGE_SIZE when query empty', () => {
		const entries = manyEntries(80);
		expect(filterFamilies(entries, '')).toHaveLength(PAGE_SIZE);
		expect(filterFamilies(entries, '')[0]?.family).toBe('Font 000');
	});

	it('respects a custom limit for empty and searched queries', () => {
		const entries = manyEntries(80);
		expect(filterFamilies(entries, '', 100)).toHaveLength(80);
		expect(filterFamilies(entries, 'Font 00', 5)).toHaveLength(5);
	});
});

describe('countMatchingFamilies', () => {
	it('counts all matches without applying the page limit', () => {
		const entries = manyEntries(80);
		expect(countMatchingFamilies(entries, '')).toBe(80);
		expect(countMatchingFamilies(entries, 'Font 00')).toBe(10);
	});
});

describe('findByFamily', () => {
	it('finds exact family name', () => {
		expect(findByFamily(sample, 'Open Sans')?.id).toBe('open-sans');
	});
});
