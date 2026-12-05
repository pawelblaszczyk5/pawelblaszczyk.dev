import type { Plugin } from "vite";

import { Effect, Match, Record } from "effect";
import { brotliCompress, constants, gzip } from "node:zlib";

const INCLUDE_PATTERN = /\.(?:html|js|json|css|svg|xml|txt|wasm)$/u;
const MIN_SIZE = 1_024;
const ENVIRONMENT_NAME = "client";

export const precompress = (): Plugin => {
	const brotliEffect = Effect.effectify(brotliCompress);
	const gzipEffect = Effect.effectify(gzip);

	return {
		apply: "build",
		applyToEnvironment: (environment) => environment.name === ENVIRONMENT_NAME,
		config: () => ({ environments: { [ENVIRONMENT_NAME]: { build: { reportCompressedSize: false } } } }),
		enforce: "post",
		generateBundle: {
			// eslint-disable-next-line unicorn/consistent-function-style -- we need standard function so we can access this bindings in Vite plugin
			async handler(_, bundle) {
				// eslint-disable-next-line unicorn/no-this-outside-of-class -- used to access Vite bindings
				const emitFile = this.emitFile.bind(this);

				await Effect.runPromise(
					Effect.gen(function* () {
						const entries = Record.values(bundle);

						yield* Effect.forEach(
							entries,
							Effect.fnUntraced(function* (entry) {
								if (!INCLUDE_PATTERN.test(entry.fileName)) {
									return;
								}

								const sourceBuffer = Match.value(entry).pipe(
									Match.when({ type: "chunk" }, (entry) => Buffer.from(entry.code)),
									Match.when({ type: "asset" }, (entry) => Buffer.from(entry.source)),
									Match.exhaustive,
								);

								if (sourceBuffer.byteLength < MIN_SIZE) {
									return;
								}

								const result = yield* Effect.all(
									{
										brotliBuffer: brotliEffect(sourceBuffer, {
											params: {
												[constants.BROTLI_PARAM_QUALITY]: 10,
												[constants.BROTLI_PARAM_SIZE_HINT]: sourceBuffer.byteLength,
											},
										}),
										gzipBuffer: gzipEffect(sourceBuffer, { level: 9 }),
									},
									{ concurrency: 1 },
								);

								if (result.gzipBuffer.byteLength < sourceBuffer.byteLength) {
									emitFile({ fileName: `${entry.fileName}.gz`, source: result.gzipBuffer, type: "asset" });
								}

								if (result.brotliBuffer.byteLength < sourceBuffer.byteLength) {
									emitFile({ fileName: `${entry.fileName}.br`, source: result.brotliBuffer, type: "asset" });
								}
							}),
							{ concurrency: 8 },
						);
					}),
				);
			},
			order: "post",
		},
		name: "precompress",
	};
};
