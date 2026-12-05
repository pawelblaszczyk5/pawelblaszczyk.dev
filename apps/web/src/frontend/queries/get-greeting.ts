import { Effect, Schema } from "effect";
import { RpcClientError } from "effect/rpc/RpcClientError";
import { Query } from "effect/ui";

import { WebRpcClient } from "#src/frontend/rpc-client.js";

export class GetGreeting extends Query.Service<GetGreeting>()("web/GetGreeting", {
	error: RpcClientError,
	staleTime: "1 minute",
	success: Schema.String,
}) {
	static readonly layer = this.toLayer(
		Effect.gen(function* () {
			const client = yield* WebRpcClient;

			return () => client.GetGreeting();
		}),
	);
}
