// src/lib/fonts/catalog.spec.ts
import { describe, it, expect } from 'vitest';
import { filterFamilies, findByFamily } from './catalog';
import type { FontEntry } from './types';

const sample: FontEntry[] = [
	{ family: 'Inter', id: 'inter' },
	{ family: 'Roboto', id: 'roboto' },
	{ family: 'Open Sans', id: 'open-sans' }
];

describe('filterFamilies', () => {
	it('filters case-insensitively by substring', () => {
		expect(filterFamilies(sample, 'rob')).toEqual([{ family: 'Roboto', id: 'roboto' }]);
	});

	it('returns first 50 when query empty', () => {
		expect(filterFamilies(sample, '').length).toBe(3);
	});
});

describe('findByFamily', () => {
	it('finds exact family name', () => {
		expect(findByFamily(sample, 'Open Sans')?.id).toBe('open-sans');
	});
});
