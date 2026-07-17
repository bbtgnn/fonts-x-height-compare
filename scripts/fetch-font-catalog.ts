// scripts/fetch-font-catalog.ts
/** One-shot: bun scripts/fetch-font-catalog.ts → src/lib/fonts/google-fonts-families.json */
type FontsourceItem = { id: string; family: string };

const res = await fetch('https://api.fontsource.org/v1/fonts');
if (!res.ok) throw new Error(`Fontsource API ${res.status}`);
const data = (await res.json()) as FontsourceItem[];

const entries = data
	.map((f) => ({ family: f.family, id: f.id }))
	.sort((a, b) => a.family.localeCompare(b.family));

const out = 'src/lib/fonts/google-fonts-families.json';
await Bun.write(out, JSON.stringify(entries, null, 2) + '\n');
console.log(`Wrote ${entries.length} families to ${out}`);
