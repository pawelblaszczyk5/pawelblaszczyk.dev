export const ICON_NAMES = ["pixelarticons-mood-sad"] as const;

export type IconName = (typeof ICON_NAMES)[number];
