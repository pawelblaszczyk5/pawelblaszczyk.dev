import { Effect, Layer } from "effect";
import { RpcSerialization, RpcServer } from "effect/rpc";

import { RPC_PATH, WebRpcs } from "#src/shared/rpc.js";

export const RpcHandlers = WebRpcs.toLayer({ GetGreeting: () => Effect.succeed("Hello from the backend") });

export const RpcRoutes = RpcServer.layerHttp({ group: WebRpcs, path: RPC_PATH, protocol: "http" }).pipe(
	Layer.provide([RpcHandlers, RpcSerialization.layerSchemaBinary()]),
);
