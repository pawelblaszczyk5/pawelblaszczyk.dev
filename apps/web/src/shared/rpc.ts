import { Schema } from "effect";
import { Rpc, RpcGroup, RpcSerialization } from "effect/rpc";

export const RPC_PATH = "/rpc";

export const WebRpcSerialization = RpcSerialization.layerSchemaBinary({ fingerprintPayloads: true });

export class WebRpcs extends RpcGroup.make(Rpc.make("GetGreeting", { success: Schema.String })) {}
