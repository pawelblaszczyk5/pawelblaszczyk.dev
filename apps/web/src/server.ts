import { NodeHttpServer, NodeRuntime } from "@effect/platform-node";
import { Array, Config, Effect, FileSystem, Layer, Path } from "effect";
import { HttpRouter, HttpStaticServer } from "effect/http";
// @effect-diagnostics-next-line nodeBuiltinImport:off -- NodeHttpServer.layerConfig requires a Node HTTP server factory.
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";

import { requestLogger } from "#src/backend/modules/observability/mod.js";
import App from "#src/entry.server.js";

const CLIENT_DIRECTORY = fileURLToPath(new URL("../client", import.meta.url));
const ONE_HOUR_IN_SECONDS = 60 * 60;
const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

const HashedAssets = HttpStaticServer.layer({
	cacheControl: `public, max-age=${ONE_YEAR_IN_SECONDS.toString()}, immutable`,
	prefix: "/assets",
	root: `${CLIENT_DIRECTORY}/assets`,
});

const PublicFiles = Layer.effectDiscard(
	Effect.gen(function* () {
		const fileSystem = yield* FileSystem.FileSystem;
		const path = yield* Path.Path;
		const router = yield* HttpRouter.HttpRouter;

		const serveFile = yield* HttpStaticServer.make({
			cacheControl: `public, max-age=${ONE_HOUR_IN_SECONDS.toString()}`,
			root: CLIENT_DIRECTORY,
		});
		const names = yield* fileSystem.readDirectory(CLIENT_DIRECTORY);
		const fileNames = yield* Effect.filter(names, (name) =>
			fileSystem.stat(path.join(CLIENT_DIRECTORY, name)).pipe(Effect.map((info) => info.type === "File")),
		);

		yield* router.addAll(
			Array.map(
				Array.filter(fileNames, (name) => name !== "index.html"),
				(name) => HttpRouter.route("GET", `/${name}`, serveFile),
			),
		);
	}),
);

const Server = NodeHttpServer.layerConfig(createServer, { port: Config.Port("PORT") });

HttpRouter.serve(Layer.mergeAll(App, HashedAssets, PublicFiles), {
	disableLogger: true,
	middleware: requestLogger,
}).pipe(Layer.provide(Server), Layer.launch, NodeRuntime.runMain);
