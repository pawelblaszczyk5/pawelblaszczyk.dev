import { msg } from "@lingui/core/macro";
import stylex from "@stylexjs/stylex";
import { Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Component, Head } from "effect/ui";
import { Html } from "effect/ui/html";

import { typography } from "@pawelblaszczyk.dev/design-system/styles/typography";
import { color } from "@pawelblaszczyk.dev/design-system/theme/color.stylex";
import { font } from "@pawelblaszczyk.dev/design-system/theme/font.stylex";
import { spacing } from "@pawelblaszczyk.dev/design-system/theme/spacing.stylex";

import { I18nProvider } from "#src/frontend/i18n.js";
import { GetGreeting } from "#src/frontend/queries/get-greeting.js";

const styles = stylex.create({
	greeting: { color: color.stone[700] },
	heading: { fontWeight: font.weight.bold },
	root: { display: "grid", gap: spacing[3], padding: spacing[6] },
});

export const HomePageNoDeps = Html.component({
	message: Schema.Never,
	model: Schema.Struct({}),
	name: "HomePage",
	queries: { greeting: { args: () => ({}), query: GetGreeting } },
	reads: { i18n: I18nProvider },
}).make({
	head: ($) => [Head.title($.reads.i18n._(msg`Home`))],
	init: () => ({}),
	update: ($) => $.model,
	view: (h) =>
		h.main
			.attrs(stylex.attrs(styles.root))
			.children(
				h.h1.attrs(stylex.attrs(typography[8], styles.heading)).children("pawelblaszczyk.dev"),
				h.p
					.attrs(stylex.attrs(styles.greeting))
					.children(
						AsyncResult.match(h.queries.greeting, {
							onFailure: () => h.reads.i18n._(msg`The greeting couldn't be loaded.`),
							onInitial: () => h.reads.i18n._(msg`Loading…`),
							onSuccess: (result) => result.value,
						}),
					),
			),
});

export const HomePage = HomePageNoDeps.pipe(Component.provide(GetGreeting.layer));
