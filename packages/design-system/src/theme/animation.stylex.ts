import stylex from "@stylexjs/stylex";

export const animation = stylex.unstable_defineVarsNested({
	duration: {
		"0": stylex.types.time("0s"),
		"1": stylex.types.time("130ms"),
		"2": stylex.types.time("175ms"),
		"3": stylex.types.time("230ms"),
		"4": stylex.types.time("310ms"),
		"5": stylex.types.time("410ms"),
		"6": stylex.types.time("550ms"),
		"7": stylex.types.time("730ms"),
		"8": stylex.types.time("975ms"),
		"9": stylex.types.time("1300ms"),
	},
	easing: { standard: "cubic-bezier(0.24, 1, 0.4, 1)" },
} as const);
