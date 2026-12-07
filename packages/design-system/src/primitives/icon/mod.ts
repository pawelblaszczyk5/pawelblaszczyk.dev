import type { Html } from "effect/ui/html";

import stylex from "@stylexjs/stylex";

import spritesheetUrl from "@pawelblaszczyk.dev/design-system/icons-spritesheet.svg";

import type { IconName } from "#src/primitives/icon/internal/names.js";
import type { CommonAllowedExternalStyles } from "#src/types/mod.js";

import { font } from "#src/theme/font.stylex.js";

export interface IconOptions {
	readonly name: IconName;
	readonly style?:
		| CommonAllowedExternalStyles<
				| "color"
				| "display"
				| "fontSize"
				| "transform"
				| "transitionDuration"
				| "transitionProperty"
				| "transitionTimingFunction"
				| "verticalAlign"
		  >
		| undefined;
}

const styles = stylex.create({ icon: { aspectRatio: "1", flexShrink: 0, fontSize: font.size[6], width: "1em" } });

export const Icon = <M>(h: Html.H<M>, options: IconOptions) =>
	h.svg
		.attrs(stylex.attrs(styles.icon, options.style))
		.attr("aria-hidden", "true")
		.children(h.use.attr("href", `${spritesheetUrl}#${options.name}`));

export { ICON_NAMES, type IconName } from "#src/primitives/icon/internal/names.js";
