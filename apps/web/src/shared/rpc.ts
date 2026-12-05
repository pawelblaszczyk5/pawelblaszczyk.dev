import { Schema } from "effect";
import { Rpc, RpcGroup, RpcSerialization } from "effect/rpc";

export const RPC_PATH = "/rpc";

// NOTE Fingerprinted payloads are smaller but need identical schemas on both sides, so a tab opened before a deploy that changed an RPC schema fails its calls until it reloads.
export const WebRpcSerialization = RpcSerialization.layerSchemaBinary({ fingerprintPayloads: true });

export class WebRpcs extends RpcGroup.make(Rpc.make("GetGreeting", { success: Schema.String })) {}
