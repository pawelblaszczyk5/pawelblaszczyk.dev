import stylex from "@stylexjs/stylex";
import { Schema } from "effect";
import { Head } from "effect/ui";
import { Html } from "effect/ui/html";

import { typography } from "@pawelblaszczyk.dev/design-system/styles/typography";
import { font } from "@pawelblaszczyk.dev/design-system/theme/font.stylex";
import { spacing } from "@pawelblaszczyk.dev/design-system/theme/spacing.stylex";

const styles = stylex.create({ heading: { fontWeight: font.weight.bold }, root: { padding: spacing[6] } });

export const NotFoundPage = Html.component({
	message: Schema.Never,
	model: Schema.Struct({}),
	name: "NotFoundPage",
}).make({
	head: () => [Head.title("Page not found")],
	init: () => ({}),
	update: ($) => $.model,
	view: (h) =>
		h.main
			.attrs(stylex.attrs(styles.root))
			.children(h.h1.attrs(stylex.attrs(typography[8], styles.heading)).children("Page not found")),
});
