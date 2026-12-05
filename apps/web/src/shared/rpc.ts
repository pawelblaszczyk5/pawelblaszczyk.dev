import { Schema } from "effect";
import { Rpc, RpcGroup } from "effect/rpc";

export const RPC_PATH = "/rpc";

export class WebRpcs extends RpcGroup.make(Rpc.make("GetGreeting", { success: Schema.String })) {}
