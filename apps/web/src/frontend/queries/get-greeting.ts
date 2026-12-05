import { Duration, Effect, Schema } from "effect";
import { RpcClientError } from "effect/rpc/RpcClientError";
import { Query } from "effect/ui";

import { WebRpcClient } from "#src/frontend/rpc-client.js";

export class GetGreeting extends Query.Service<GetGreeting>()(
	"@pawelblaszczyk.dev/web/frontend/queries/get-greeting/GetGreeting",
	{ error: RpcClientError, staleTime: Duration.minutes(1), success: Schema.String },
) {
	static readonly layer = this.toLayer(
		Effect.gen(function* () {
			const client = yield* WebRpcClient;

			return () => client.GetGreeting();
		}),
	);
}
