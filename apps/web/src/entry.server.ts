import { Array, Duration, Effect, Layer, Option } from "effect";
import { HttpRouter, HttpServerRequest, HttpServerResponse } from "effect/http";
import { RpcTest } from "effect/rpc";
import { Router } from "effect/ui";
import { HtmlServer } from "effect/ui/html";
import { document } from "virtual:effect/ui/document";

import { ServerObservability } from "#src/backend/modules/observability/mod.js";
import { RpcHandlers, RpcRoutes } from "#src/backend/rpc/mod.js";
import { App } from "#src/frontend/app.js";
import { AppRoute } from "#src/frontend/routes.js";
import { WebRpcClient } from "#src/frontend/rpc-client.js";
import { WebRpcs } from "#src/shared/rpc.js";

// NOTE Server rendering calls the RPC handlers in-process, without a network round trip.
const InProcessRpcClient = Layer.effect(WebRpcClient, RpcTest.makeClient(WebRpcs)).pipe(Layer.provide(RpcHandlers));

const render = HtmlServer.renderToHtml(App, Router.props(AppRoute), { budget: Duration.millis(300) });

const Pages = Layer.effectDiscard(
	Effect.gen(function* () {
		const router = yield* HttpRouter.HttpRouter;
		const rpcClient = yield* WebRpcClient;

		yield* router.add(
			"GET",
			"*",
			Effect.gen(function* () {
				const request = yield* HttpServerRequest.HttpServerRequest;
				const resolved = AppRoute.resolve(request.url);

				if (Option.isNone(resolved)) {
					return HttpServerResponse.text("Not found", { status: 404 });
				}

				const hasInvalidSearch = Array.isReadonlyArrayNonEmpty(resolved.value.invalid);

				if (hasInvalidSearch || resolved.value.redirected) {
					return HttpServerResponse.redirect(AppRoute.print(resolved.value.route), {
						status: hasInvalidSearch ? 302 : 301,
					});
				}

				const rendered = yield* render.pipe(
					// @effect-diagnostics-next-line strictEffectProvide:off -- the Router is per request, as in Effect UI's own `layerHttp`
					Effect.provide(Router.static({ routes: AppRoute, url: request.url })),
					Effect.provideService(WebRpcClient, rpcClient),
				);

				return HttpServerResponse.text(document(rendered), {
					contentType: "text/html",
					status: resolved.value.notFound ? 404 : 200,
				});
			}),
		);
	}),
).pipe(Layer.provide(InProcessRpcClient));

// NOTE Observability is part of this Layer's output, so the server that runs it, in dev and in production, logs and traces with it.
const AppLayer = Layer.mergeAll(Pages, RpcRoutes).pipe(Layer.provideMerge(ServerObservability));

export default AppLayer;

export const prerender: ReadonlyArray<string> = [];
