import { msg } from "@lingui/core/macro";
import stylex from "@stylexjs/stylex";
import { Schema } from "effect";
import { Head } from "effect/ui";
import { Html } from "effect/ui/html";

import { Icon } from "@pawelblaszczyk.dev/design-system/primitives/icon";
import { typography } from "@pawelblaszczyk.dev/design-system/styles/typography";
import { color } from "@pawelblaszczyk.dev/design-system/theme/color.stylex";
import { font } from "@pawelblaszczyk.dev/design-system/theme/font.stylex";
import { spacing } from "@pawelblaszczyk.dev/design-system/theme/spacing.stylex";

import { I18nProvider } from "#src/frontend/i18n.js";

const styles = stylex.create({
	heading: { fontWeight: font.weight.bold },
	icon: { color: color.stone[500], fontSize: font.size[9] },
	root: { display: "grid", gap: spacing[3], justifyItems: "start", padding: spacing[6] },
});

export const NotFoundPage = Html.component({
	message: Schema.Never,
	model: Schema.Struct({}),
	name: "NotFoundPage",
	reads: { i18n: I18nProvider },
}).make({
	head: ($) => [Head.title($.reads.i18n._(msg`Page not found`))],
	init: () => ({}),
	update: ($) => $.model,
	view: (h) =>
		h.main
			.attrs(stylex.attrs(styles.root))
			.children(
				Icon(h, { name: "pixelarticons-mood-sad", style: styles.icon }),
				h.h1.attrs(stylex.attrs(typography[8], styles.heading)).children(h.reads.i18n._(msg`Page not found`)),
			),
});
