// src/lib/fonts/size-matcher.spec.ts
import { describe, it, expect } from 'vitest';
import { matchSize, formatPx, resolvedSize } from './size-matcher';

describe('matchSize', () => {
	it('returns base size when ratios are equal', () => {
		expect(matchSize(16, 0.5, 0.5)).toBe(16);
	});

	it('scales up when target has smaller x-height ratio', () => {
		// base ratio 0.5, target 0.25 → target must be 2× base size
		expect(matchSize(16, 0.5, 0.25)).toBe(32);
	});

	it('scales down when target has larger x-height ratio', () => {
		expect(matchSize(16, 0.5, 1)).toBe(8);
	});
});

describe('resolvedSize', () => {
	it('matches when correction is on', () => {
		expect(
			resolvedSize(16, 0.5, 0.25, { correctionEnabled: true, isBase: false })
		).toBe(32);
	});

	it('returns base px when correction is off', () => {
		expect(
			resolvedSize(16, 0.5, 0.25, { correctionEnabled: false, isBase: false })
		).toBe(16);
	});

	it('returns base px for the base column even when correction is on', () => {
		expect(
			resolvedSize(16, 0.5, 0.25, { correctionEnabled: true, isBase: true })
		).toBe(16);
	});
});

describe('formatPx', () => {
	it('formats to one decimal', () => {
		expect(formatPx(14.234)).toBe('14.2px');
		expect(formatPx(16)).toBe('16.0px');
	});
});
