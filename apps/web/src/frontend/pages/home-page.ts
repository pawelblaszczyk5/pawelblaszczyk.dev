import { Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Component, Head } from "effect/ui";
import { Html } from "effect/ui/html";

import { GetGreeting } from "#src/frontend/queries/get-greeting.js";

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
		h.main(
			h.h1("pawelblaszczyk.dev"),
			AsyncResult.match(h.queries.greeting, {
				onFailure: () => h.p("The greeting couldn't be loaded."),
				onInitial: () => h.p("Loading…"),
				onSuccess: (result) => h.p(result.value),
			}),
		),
});

export const HomePage = HomePageNoDeps.pipe(Component.provide(GetGreeting.layer));
