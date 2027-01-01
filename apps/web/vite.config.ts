import { DevToolsVite } from "@effect/ui-devtools/node";
import { lingui } from "@lingui/vite-plugin";
import babel from "@rolldown/plugin-babel";
// @ts-expect-error - untyped module
import stylexPostcssPlugin from "@stylexjs/postcss-plugin";
import { Predicate } from "effect";
import * as HtmlServerVite from "effect/ui/html/HtmlServerVite";
import { FontaineTransform } from "fontaine";
import { defineConfig } from "vite";
import devtoolsJson from "vite-plugin-devtools-json";

import { env } from "@pawelblaszczyk.dev/design-system/stylex-env";

const SERVER_ENVIRONMENT = "server";

const typedStylexPostcssPlugin = stylexPostcssPlugin as (options: {
	babelConfig: unknown;
	include: Array<string>;
	useCSSLayers: boolean;
}) => never;

export default defineConfig((environment) => {
	const stylexBabelPlugin = [
		"@stylexjs/babel-plugin",
		{
			dev: environment.command === "serve",
			env,
			treeshakeCompensation: true,
			unstable_moduleResolution: { type: "commonJS" },
		},
	];

	return {
		build: { assetsInlineLimit: 0, outDir: "dist/client" },
		builder: {
			buildApp: async (builder) => {
				const serverEnvironment = builder.environments[SERVER_ENVIRONMENT];

				if (Predicate.isUndefined(serverEnvironment)) {
					throw new TypeError(`Missing "${SERVER_ENVIRONMENT}" environment`);
				}

				await builder.build(serverEnvironment);
			},
		},
		css: {
			postcss: {
				plugins: [
					typedStylexPostcssPlugin({
						babelConfig: { babelrc: false, parserOpts: { plugins: ["typescript"] }, plugins: [stylexBabelPlugin] },
						include: ["./src/**/*.ts", "../../packages/*/dist/src/**/*.js"],
						useCSSLayers: true,
					}),
				],
			},
		},
		environments: {
			[SERVER_ENVIRONMENT]: {
				build: { outDir: "dist/server", rolldownOptions: { input: "src/server.ts" } },
				consumer: "server",
			},
		},
		optimizeDeps: { include: ["@effect/ui-devtools"] },
		plugins: [
			babel({ plugins: [["@lingui/babel-plugin-lingui-macro", {}], stylexBabelPlugin] }),
			lingui({ failOnCompileError: true, failOnMissing: environment.command === "build" }),
			HtmlServerVite.plugin({ entry: "/src/entry.server.ts" }),
			FontaineTransform.vite({ fallbacks: {} }),
			devtoolsJson(),
			DevToolsVite.plugin({ dispatch: true, port: 9_301 }),
		],
		server: { port: 9_300, strictPort: true },
	};
});
