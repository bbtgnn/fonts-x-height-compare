/** Matched CSS px so target font shares the base font's x-height at baseSizePx. */
export function matchSize(baseSizePx: number, baseRatio: number, targetRatio: number): number {
	if (baseRatio <= 0 || targetRatio <= 0) {
		throw new Error('ratios must be positive');
	}
	return baseSizePx * (baseRatio / targetRatio);
}

export function formatPx(size: number): string {
	return `${size.toFixed(1)}px`;
}
