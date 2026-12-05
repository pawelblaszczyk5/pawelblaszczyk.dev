import stylex from "@stylexjs/stylex";

export const media = stylex.defineConsts({
	forcedColors: "@media (forced-colors: active)",
	reducedMotion: "@media (prefers-reduced-motion: reduce)",
	touchscreen: "@media (any-pointer: coarse)",
} as const);
