import type { InlineDrawFont } from './inline-canvas';

const NO_KERNING = { kerning: false } as const;

export type OpenTypeDrawSource = {
	getAdvanceWidth: (
		text: string,
		fontSize: number,
		options?: { kerning?: boolean }
	) => number;
	charToGlyph: (char: string) => {
		getPath: (
			x: number,
			y: number,
			fontSize: number
		) => { draw: (ctx: CanvasRenderingContext2D) => void };
	};
};

export function measureTextAdvanceWidth(
	font: OpenTypeDrawSource,
	text: string,
	fontSize: number
): number {
	let width = 0;
	for (const ch of text) {
		width += font.getAdvanceWidth(ch, fontSize, NO_KERNING);
	}
	return width;
}

export function drawTextCharByChar(
	font: OpenTypeDrawSource,
	ctx: CanvasRenderingContext2D,
	text: string,
	x: number,
	y: number,
	fontSize: number
): void {
	let cursorX = x;
	for (const ch of text) {
		const path = font.charToGlyph(ch).getPath(cursorX, y, fontSize);
		path.draw(ctx);
		cursorX += font.getAdvanceWidth(ch, fontSize, NO_KERNING);
	}
}

export function opentypeFontToInlineDraw(
	fontId: string,
	font: OpenTypeDrawSource
): InlineDrawFont {
	return {
		fontId,
		getAdvanceWidth: (text, fontSize) => measureTextAdvanceWidth(font, text, fontSize),
		draw: (ctx, text, x, y, fontSize) => drawTextCharByChar(font, ctx, text, x, y, fontSize)
	};
}
