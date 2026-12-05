export const env = {
	negative: (value: string) => `calc(-1 * ${value})`,
	withOpacity: (color: string, opacity: number | string) =>
		`color-mix(in srgb, ${color} calc(${opacity.toString()} * 100%), transparent)`,
} as const;

declare module "@stylexjs/stylex/lib/types/StyleXTypes" {
	interface Register {
		readonly env: typeof env;
	}
}
