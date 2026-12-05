import stylex from "@stylexjs/stylex";

export const font = stylex.unstable_defineVarsNested({
	family: { mono: "var(--font-family-mono)", sans: "var(--font-family-sans)" },
	letterSpacing: {
		"1": "0.0025em",
		"2": "0em",
		"3": "0em",
		"4": "-0.0025em",
		"5": "-0.005em",
		"6": "-0.00625em",
		"7": "-0.0075em",
		"8": "-0.01em",
		"9": "-0.025em",
	},
	lineHeight: {
		"1": "1rem",
		"2": "1.25rem",
		"3": "1.5rem",
		"4": "1.625rem",
		"5": "1.75rem",
		"6": "1.875rem",
		"7": "2.25rem",
		"8": "2.5rem",
		"9": "3.75rem",
	},
	size: {
		"1": "0.75rem",
		"2": "0.875rem",
		"3": "1rem",
		"4": "1.125rem",
		"5": "1.25rem",
		"6": "1.5rem",
		"7": "1.75rem",
		"8": "2.1875rem",
		"9": "3.75rem",
	},
	/* eslint-disable perfectionist/sort-objects -- Keep font weights in ascending order. */
	weight: {
		light: stylex.types.number(300),
		regular: stylex.types.number(400),
		medium: stylex.types.number(500),
		semibold: stylex.types.number(600),
		bold: stylex.types.number(700),
	},
	/* eslint-enable perfectionist/sort-objects -- Restore default object ordering. */
} as const);
