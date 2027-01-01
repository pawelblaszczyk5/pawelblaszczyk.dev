import { Schema } from "effect";
import { Head } from "effect/ui";
import { Html } from "effect/ui/html";

export const NotFoundPage = Html.component({
	message: Schema.Never,
	model: Schema.Struct({}),
	name: "NotFoundPage",
}).make({
	head: () => [Head.title("Page not found")],
	init: () => ({}),
	update: ($) => $.model,
	view: (h) => h.main(h.h1("Page not found")),
});
