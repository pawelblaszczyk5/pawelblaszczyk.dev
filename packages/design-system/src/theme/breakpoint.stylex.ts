import stylex from "@stylexjs/stylex";

export const breakpointQuery = stylex.defineConsts({
	"1": "(min-width: 640px)",
	"2": "(min-width: 768px)",
	"3": "(min-width: 1024px)",
	"4": "(min-width: 1280px)",
	"5": "(min-width: 1536px)",
} as const);

export const breakpoint = stylex.defineConsts({
	"1": `@media ${breakpointQuery[1]}`,
	"2": `@media ${breakpointQuery[2]}`,
	"3": `@media ${breakpointQuery[3]}`,
	"4": `@media ${breakpointQuery[4]}`,
	"5": `@media ${breakpointQuery[5]}`,
} as const);
