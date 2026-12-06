import { DevToolsVite } from "@effect/ui-devtools/node";
import { Predicate } from "effect";
import * as HtmlServerVite from "effect/ui/html/HtmlServerVite";
import { defineConfig } from "vite";

const SERVER_ENVIRONMENT = "server";

export default defineConfig({
	build: { outDir: "dist/client" },
	builder: {
		// NOTE Runs after the Effect UI plugin has built the client, so the production server gets the built `index.html` as its document template.
		buildApp: async (builder) => {
			const serverEnvironment = builder.environments[SERVER_ENVIRONMENT];

			if (Predicate.isUndefined(serverEnvironment)) {
				throw new TypeError(`Missing "${SERVER_ENVIRONMENT}" environment`);
			}

			await builder.build(serverEnvironment);
		},
	},
	environments: {
		[SERVER_ENVIRONMENT]: {
			build: { outDir: "dist/server", rolldownOptions: { input: "src/server.ts" } },
			consumer: "server",
		},
	},
	plugins: [
		HtmlServerVite.plugin({ entry: "/src/entry.server.ts" }),
		DevToolsVite.plugin({ dispatch: true, port: 9_301 }),
	],
	server: { port: 9_300, strictPort: true },
});
