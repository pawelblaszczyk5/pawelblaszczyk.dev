import stylex from "@stylexjs/stylex";

/* eslint-disable perfectionist/sort-objects -- Keep opacity values in ascending order. */

export const opacity = stylex.defineVars({
	disabled: stylex.types.number(0.4),
	muted: stylex.types.number(0.64),
	full: stylex.types.number(1),
} as const);

/* eslint-enable perfectionist/sort-objects -- Restore default object ordering. */
