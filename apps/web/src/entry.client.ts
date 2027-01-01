import type { Renderer } from "effect/ui";

import { Effect, Layer, Logger, Predicate } from "effect";
import { FetchHttpClient } from "effect/http";
import { Router } from "effect/ui";
import { BrowserRouter, HtmlHydrate } from "effect/ui/html";

import { App } from "#src/frontend/app.js";
import { AppRoute } from "#src/frontend/routes.js";
import { WebRpcClient } from "#src/frontend/rpc-client.js";

const root = document.querySelector("#app");
const state = document.querySelector("#state")?.textContent;

if (Predicate.isNull(root) || Predicate.isUndefined(state)) {
	throw new TypeError("Server-rendered root and state must be present in the document");
}

// @effect-diagnostics-next-line globalJson:off -- Effect UI serializes the hydration state into the document.
HtmlHydrate.hydrate(App, Router.props(AppRoute), root, JSON.parse(state) as Renderer.State).pipe(
	Layer.provide([BrowserRouter.layer({ routes: AppRoute }), WebRpcClient.layerHttp]),
	Layer.provide(FetchHttpClient.layer),
	Layer.provide(Logger.layer([Logger.consolePrettyBrowser({ colors: true })])),
	Layer.launch,
	Effect.runFork,
);
