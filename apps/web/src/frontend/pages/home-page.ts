import stylex from "@stylexjs/stylex";
import { Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Component, Head } from "effect/ui";
import { Html } from "effect/ui/html";

import { typography } from "@pawelblaszczyk.dev/design-system/styles/typography";
import { color } from "@pawelblaszczyk.dev/design-system/theme/color.stylex";
import { font } from "@pawelblaszczyk.dev/design-system/theme/font.stylex";
import { spacing } from "@pawelblaszczyk.dev/design-system/theme/spacing.stylex";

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
}).make({
	head: () => [Head.title("Home")],
	init: () => ({}),
	update: ($) => $.model,
	view: (h) =>
		h.main
			.attrs(stylex.attrs(styles.root))
			.children(
				h.h1.attrs(stylex.attrs(typography[8], styles.heading)).children("pawelblaszczyk.dev"),
				AsyncResult.match(h.queries.greeting, {
					onFailure: () => h.p.attrs(stylex.attrs(styles.greeting)).children("The greeting couldn't be loaded."),
					onInitial: () => h.p.attrs(stylex.attrs(styles.greeting)).children("Loading…"),
					onSuccess: (result) => h.p.attrs(stylex.attrs(styles.greeting)).children(result.value),
				}),
			),
});

export const HomePage = HomePageNoDeps.pipe(Component.provide(GetGreeting.layer));
