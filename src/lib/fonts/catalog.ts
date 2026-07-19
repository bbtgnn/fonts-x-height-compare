// src/lib/fonts/catalog.ts
import type { FontEntry } from './types';

export const PAGE_SIZE = 50;

function matchingFamilies(entries: FontEntry[], query: string): FontEntry[] {
	const q = query.trim().toLowerCase();
	if (!q) return entries;
	return entries.filter((e) => e.family.toLowerCase().includes(q));
}

export function filterFamilies(
	entries: FontEntry[],
	query: string,
	limit: number = PAGE_SIZE
): FontEntry[] {
	return matchingFamilies(entries, query).slice(0, limit);
}

export function countMatchingFamilies(entries: FontEntry[], query: string): number {
	return matchingFamilies(entries, query).length;
}

export function findByFamily(entries: FontEntry[], family: string): FontEntry | undefined {
	return entries.find((e) => e.family === family);
}
