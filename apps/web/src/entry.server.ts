import { Layer } from "effect";
import { RpcTest } from "effect/rpc";
import { layerHttp } from "effect/ui/html/HtmlServerHttp";
import { document } from "virtual:effect/ui/document";

import { RpcHandlers, RpcRoutes } from "#src/backend/rpc.js";
import { App } from "#src/frontend/app.js";
import { AppRoute } from "#src/frontend/routes.js";
import { WebRpcClient } from "#src/frontend/rpc-client.js";
import { WebRpcs } from "#src/shared/rpc.js";

// NOTE Server rendering calls the RPC handlers in-process, without a network round trip.
const InProcessRpcClient = Layer.effect(WebRpcClient, RpcTest.makeClient(WebRpcs)).pipe(Layer.provide(RpcHandlers));

const Pages = layerHttp(App, { budget: "300 millis", document, routes: AppRoute }).pipe(
	Layer.provide(InProcessRpcClient),
);

export default Layer.mergeAll(Pages, RpcRoutes);

export const prerender: ReadonlyArray<string> = [];
