import type { RpcClientError } from "effect/rpc/RpcClientError";

import { Context, Layer } from "effect";
import { RpcClient, RpcSerialization } from "effect/rpc";

import { RPC_PATH, WebRpcs } from "#src/shared/rpc.js";

export class WebRpcClient extends Context.Service<WebRpcClient, RpcClient.FromGroup<typeof WebRpcs, RpcClientError>>()(
	"@pawelblaszczyk.dev/web/frontend/rpc-client/WebRpcClient",
) {
	static readonly layerHttp = Layer.effect(WebRpcClient, RpcClient.make(WebRpcs)).pipe(
		Layer.provide(RpcClient.layerProtocolHttp({ batch: { window: "5 millis" }, url: RPC_PATH })),
		Layer.provide(RpcSerialization.layerSchemaBinary()),
	);
}
