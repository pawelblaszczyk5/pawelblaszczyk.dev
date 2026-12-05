import stylex from "@stylexjs/stylex";

/* eslint-disable perfectionist/sort-objects -- Keep palettes and their shades in design-system order. */

export const color = stylex.unstable_defineVarsNested({
	black: stylex.types.color("oklch(0% 0 0)"),
	currentColor: "currentColor",
	transparent: stylex.types.color("transparent"),
	white: stylex.types.color("oklch(100% 0 0)"),
	stone: {
		"50": stylex.types.color("oklch(97.81% 0.0017 145.56)"),
		"100": stylex.types.color("oklch(93.6% 0.0017 145.56)"),
		"200": stylex.types.color("oklch(88.45% 0.0011 197.14)"),
		"300": stylex.types.color("oklch(80.83% 0.0036 174.46)"),
		"400": stylex.types.color("oklch(70.54% 0.0048 179.67)"),
		"500": stylex.types.color("oklch(63.89% 0.006 182.92)"),
		"600": stylex.types.color("oklch(58.89% 0.006 196.99)"),
		"700": stylex.types.color("oklch(50.99% 0.0052 179.57)"),
		"800": stylex.types.color("oklch(44.32% 0.0039 197.02)"),
		"900": stylex.types.color("oklch(39.1% 0.0043 174.26)"),
		"950": stylex.types.color("oklch(28.4% 0.0014 197.08)"),
	},
	turquoise: {
		"50": stylex.types.color("oklch(97.76% 0.0064 197.05)"),
		"100": stylex.types.color("oklch(93.67% 0.0139 202.45)"),
		"200": stylex.types.color("oklch(88.48% 0.0276 199.49)"),
		"300": stylex.types.color("oklch(80.68% 0.0445 201.72)"),
		"400": stylex.types.color("oklch(70.62% 0.0709 200.38)"),
		"500": stylex.types.color("oklch(63.7% 0.087 201.13)"),
		"600": stylex.types.color("oklch(58.82% 0.1 200.94)"),
		"700": stylex.types.color("oklch(51.01% 0.0825 200.4)"),
		"800": stylex.types.color("oklch(44.5% 0.0678 200.55)"),
		"900": stylex.types.color("oklch(39.36% 0.0563 200.28)"),
		"950": stylex.types.color("oklch(28.55% 0.0321 202.04)"),
	},
	yellow: {
		"50": stylex.types.color("oklch(97.73% 0.0445 100.28)"),
		"100": stylex.types.color("oklch(92.32% 0.1324 105.45)"),
		"200": stylex.types.color("oklch(88.7% 0.1267 105.76)"),
		"300": stylex.types.color("oklch(80.91% 0.1138 105.31)"),
		"400": stylex.types.color("oklch(70.34% 0.0952 105.12)"),
		"500": stylex.types.color("oklch(63.88% 0.0857 105.42)"),
		"600": stylex.types.color("oklch(57.47% 0.0735 103.73)"),
		"700": stylex.types.color("oklch(50.89% 0.0644 105.13)"),
		"800": stylex.types.color("oklch(44.56% 0.0537 105.62)"),
		"900": stylex.types.color("oklch(38.94% 0.0436 102.94)"),
		"950": stylex.types.color("oklch(28.54% 0.0258 104.7)"),
	},
	rose: {
		"50": stylex.types.color("oklch(97.54% 0.0119 23.7)"),
		"100": stylex.types.color("oklch(93.76% 0.0314 27.41)"),
		"200": stylex.types.color("oklch(88.51% 0.0588 26.09)"),
		"300": stylex.types.color("oklch(80.63% 0.0984 25.6)"),
		"400": stylex.types.color("oklch(70.51% 0.1481 24.99)"),
		"500": stylex.types.color("oklch(63.65% 0.1787 24.43)"),
		"600": stylex.types.color("oklch(59.9% 0.1947 24.04)"),
		"700": stylex.types.color("oklch(50.96% 0.1573 24.23)"),
		"800": stylex.types.color("oklch(44.29% 0.1293 24.61)"),
		"900": stylex.types.color("oklch(39.03% 0.1075 24.22)"),
		"950": stylex.types.color("oklch(28.62% 0.064 26.11)"),
	},
} as const);

/* eslint-enable perfectionist/sort-objects -- Restore default object ordering. */
