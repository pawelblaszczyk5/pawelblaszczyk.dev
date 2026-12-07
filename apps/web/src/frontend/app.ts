// cspell:ignore wght

import geistLatinUrl from "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2";
import { Schema } from "effect";
import { Head, Router, UiSchema } from "effect/ui";
import { Html, HtmlHead } from "effect/ui/html";

import { I18nProvider } from "#src/frontend/i18n.js";
import { HomePage } from "#src/frontend/pages/home-page.js";
import { NotFoundPage } from "#src/frontend/pages/not-found-page.js";
import { AppRoute } from "#src/frontend/routes.js";

const AppMessage = UiSchema.TaggedEnum({ ChangedRoute: { route: AppRoute } });

export const App = Html.component({
	message: AppMessage,
	model: Schema.Struct({ route: AppRoute }),
	name: "App",
	props: Schema.Struct({ route: AppRoute }),
}).make({
	head: () => [
		Head.titleTemplate((title) => `${title} | pawelblaszczyk.dev`),
		HtmlHead.link({ as: "font", crossorigin: "anonymous", href: geistLatinUrl, rel: "preload", type: "font/woff2" }),
	],
	init: ($) => ({ route: $.props.route }),
	subscriptions: ($) => [Router.subscription(AppRoute, $.model.route, (route) => AppMessage.ChangedRoute({ route }))],
	update: { ChangedRoute: ($, message) => $.evolve({ route: message.route }) },
	view: (h, model) =>
		I18nProvider(h, {
			props: { locale: "en-US" },
			view: () =>
				AppRoute.match(model.route, {
					Home: (route) => HomePage(h, { key: AppRoute.printPath(route) }),
					NotFound: (route) => NotFoundPage(h, { key: AppRoute.printPath(route) }),
				}),
		}),
});
