import { describe, it, expect } from 'vitest';
import { measureTextAdvanceWidth } from './opentype-draw';

describe('measureTextAdvanceWidth', () => {
	it('sums per-character advance widths with kerning disabled', () => {
		const calls: { text: string; size: number; kerning?: boolean }[] = [];
		const mockFont = {
			getAdvanceWidth: (text: string, size: number, options?: { kerning?: boolean }) => {
				calls.push({ text, size, kerning: options?.kerning });
				return size;
			},
			charToGlyph: () => ({
				getPath: () => ({ draw: () => {} })
			})
		};

		expect(measureTextAdvanceWidth(mockFont, 'abc', 10)).toBe(30);
		expect(calls).toEqual([
			{ text: 'a', size: 10, kerning: false },
			{ text: 'b', size: 10, kerning: false },
			{ text: 'c', size: 10, kerning: false }
		]);
	});
});
