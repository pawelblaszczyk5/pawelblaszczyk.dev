import stylex from "@stylexjs/stylex";

export const radius = stylex.defineVars({
	"1": stylex.types.length("3px"),
	"2": stylex.types.length("4px"),
	"3": stylex.types.length("6px"),
	"4": stylex.types.length("8px"),
	"5": stylex.types.length("12px"),
	"6": stylex.types.length("16px"),
	full: stylex.types.length("9999px"),
});
