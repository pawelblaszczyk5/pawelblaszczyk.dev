import { RuleTester } from "@typescript-eslint/rule-tester";

import { rule } from "#src/rules/no-catch-all.js";

const ruleTester = new RuleTester();

ruleTester.run("no-catch-all", rule, {
	valid: [
		{
			name: "allows handling errors by tag",
			code: /* ts */ `
				effect.pipe(
					Effect.catchTag("A", () => Effect.void),
					Effect.catchTags({ B: () => Effect.void }),
				);
			`,
		},
		{ name: "allows Stream.catchTag", code: /* ts */ `stream.pipe(Stream.catchTag("A", () => Stream.empty));` },
		{ name: "allows Effect.ignore", code: /* ts */ `effect.pipe(Effect.ignore);` },
		{ name: "allows Layer.catchTag", code: /* ts */ `layer.pipe(Layer.catchTag("A", () => Layer.empty));` },
		{
			name: "allows catch on other modules",
			code: /* ts */ `
				promise.catch(() => undefined);
				Option.mapError;
			`,
		},
	],
	invalid: [
		{
			name: "reports Effect.catch",
			code: /* ts */ `effect.pipe(Effect.catch(() => Effect.void));`,
			errors: [{ messageId: "noCatchAll", data: { handler: "Effect.catch", module: "Effect" } }],
		},
		{
			name: "reports Effect.mapError",
			code: /* ts */ `effect.pipe(Effect.mapError((cause) => new Error(cause)));`,
			errors: [{ messageId: "noCatchAll", data: { handler: "Effect.mapError", module: "Effect" } }],
		},
		{
			name: "reports Stream.catch",
			code: /* ts */ `stream.pipe(Stream.catch(() => Stream.empty));`,
			errors: [{ messageId: "noCatchAll", data: { handler: "Stream.catch", module: "Stream" } }],
		},
		{
			name: "reports Stream.mapError",
			code: /* ts */ `stream.pipe(Stream.mapError((cause) => new Error(cause)));`,
			errors: [{ messageId: "noCatchAll", data: { handler: "Stream.mapError", module: "Stream" } }],
		},
		{
			name: "reports Layer.catch",
			code: /* ts */ `value.pipe(Layer.catch(() => Layer.empty));`,
			errors: [{ messageId: "noCatchAll", data: { handler: "Layer.catch", module: "Layer" } }],
		},
		{
			name: "reports Effect.orDie",
			code: /* ts */ `value.pipe(Effect.orDie);`,
			errors: [{ messageId: "noOrDie", data: { handler: "Effect.orDie", module: "Effect" } }],
		},
		{
			name: "reports Stream.orDie",
			code: /* ts */ `value.pipe(Stream.orDie);`,
			errors: [{ messageId: "noOrDie", data: { handler: "Stream.orDie", module: "Stream" } }],
		},
		{
			name: "reports Layer.orDie",
			code: /* ts */ `value.pipe(Layer.orDie);`,
			errors: [{ messageId: "noOrDie", data: { handler: "Layer.orDie", module: "Layer" } }],
		},
		{
			name: "reports a handler passed by reference",
			code: /* ts */ `const handle = Effect.mapError;`,
			errors: [{ messageId: "noCatchAll", data: { handler: "Effect.mapError", module: "Effect" } }],
		},
	],
});
