export type MetricSource = 'os2' | 'glyph';

export type FontEntry = {
	family: string;
	id: string;
};

export type MetricsOk = {
	status: 'ok';
	ratio: number;
	source: MetricSource;
	ascenderRatio: number;
	descenderRatio: number;
	capHeightRatio: number;
};

export type MetricsPending = { status: 'idle' | 'loading' };
export type MetricsError = { status: 'error'; message: string };
export type MetricsState = MetricsOk | MetricsPending | MetricsError;

export type ComparisonColumn = {
	id: string;
	family: string;
	fontId: string;
};

export type ComparisonSnapshot = {
	columns: { family: string; fontId: string }[];
	baseIndex: number;
	previewText: string;
	ladderSizes: number[];
	inlineStep: number;
};
