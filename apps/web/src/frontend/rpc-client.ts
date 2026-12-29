import type { RpcClientError } from "effect/rpc/RpcClientError";

import { Context, Duration, Layer } from "effect";
import { RpcClient } from "effect/rpc";

import { RPC_PATH, WebRpcs, WebRpcSerialization } from "#src/shared/rpc.js";

export class WebRpcClient extends Context.Service<WebRpcClient, RpcClient.FromGroup<typeof WebRpcs, RpcClientError>>()(
	"@pawelblaszczyk.dev/web/frontend/rpc-client/WebRpcClient",
) {
	static readonly layerHttp = RpcClient.make(WebRpcs).pipe(
		Layer.effect(WebRpcClient),
		Layer.provide(RpcClient.layerProtocolHttp({ batch: { window: Duration.millis(5) }, url: RPC_PATH })),
		Layer.provide(WebRpcSerialization),
	);
}
