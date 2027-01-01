import { Array, Duration, Effect, Layer, Option, Predicate, Stream } from "effect";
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
const InProcessRpcClient = RpcTest.makeClient(WebRpcs).pipe(Layer.effect(WebRpcClient), Layer.provide(RpcHandlers));

const render = HtmlServer.renderToStream(App, Router.props(AppRoute), {
	budget: Duration.millis(100),
	deadline: Duration.seconds(3),
});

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

				const routerContext = yield* Layer.build(Router.static({ routes: AppRoute, url: request.url }));
				const rendered = yield* render.pipe(
					Effect.provideContext(routerContext),
					Effect.provideService(WebRpcClient, rpcClient),
				);

				const html = document(rendered);
				const options = { contentType: "text/html", status: resolved.value.notFound ? 404 : 200 };

				if (Predicate.isUndefined(rendered.state["~pending"])) {
					return HttpServerResponse.text(html, options);
				}

				return HttpServerResponse.stream(Stream.encodeText(HtmlServer.streamDocument(html, rendered.late)), options);
			}),
		);
	}),
).pipe(Layer.provide(InProcessRpcClient));

const AppLayer = Layer.mergeAll(Pages, RpcRoutes).pipe(Layer.provideMerge(ServerObservability));

export default AppLayer;

export const prerender: ReadonlyArray<string> = [];
