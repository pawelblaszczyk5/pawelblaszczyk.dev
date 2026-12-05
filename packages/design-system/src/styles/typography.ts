import stylex from "@stylexjs/stylex";

import { font } from "#src/theme/font.stylex.js";

export const typography = stylex.create({
	"1": { fontSize: font.size[1], letterSpacing: font.letterSpacing[1], lineHeight: font.lineHeight[1] },
	"2": { fontSize: font.size[2], letterSpacing: font.letterSpacing[2], lineHeight: font.lineHeight[2] },
	"3": { fontSize: font.size[3], letterSpacing: font.letterSpacing[3], lineHeight: font.lineHeight[3] },
	"4": { fontSize: font.size[4], letterSpacing: font.letterSpacing[4], lineHeight: font.lineHeight[4] },
	"5": { fontSize: font.size[5], letterSpacing: font.letterSpacing[5], lineHeight: font.lineHeight[5] },
	"6": { fontSize: font.size[6], letterSpacing: font.letterSpacing[6], lineHeight: font.lineHeight[6] },
	"7": { fontSize: font.size[7], letterSpacing: font.letterSpacing[7], lineHeight: font.lineHeight[7] },
	"8": { fontSize: font.size[8], letterSpacing: font.letterSpacing[8], lineHeight: font.lineHeight[8] },
	"9": { fontSize: font.size[9], letterSpacing: font.letterSpacing[9], lineHeight: font.lineHeight[9] },
});
