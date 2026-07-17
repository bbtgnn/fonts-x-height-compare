// src/lib/fonts/catalog.ts
import type { FontEntry } from './types';

const EMPTY_QUERY_LIMIT = 50;

export function filterFamilies(entries: FontEntry[], query: string): FontEntry[] {
	const q = query.trim().toLowerCase();
	if (!q) return entries.slice(0, EMPTY_QUERY_LIMIT);
	return entries.filter((e) => e.family.toLowerCase().includes(q)).slice(0, EMPTY_QUERY_LIMIT);
}

export function findByFamily(entries: FontEntry[], family: string): FontEntry | undefined {
	return entries.find((e) => e.family === family);
}
