import { RuleTester } from "@typescript-eslint/rule-tester";
import path from "node:path";

import { rule } from "#src/rules/enforce-catch-at-error-source.js";

const ruleTester = new RuleTester({
	languageOptions: {
		parserOptions: {
			projectService: { allowDefaultProject: ["file.ts"], defaultProject: "tsconfig.source.json" },
			tsconfigRootDir: path.resolve(import.meta.dirname, "../.."),
		},
	},
});

const preamble = /* ts */ `
	import { Effect } from "effect";

	declare const failA: Effect.Effect<number, { readonly _tag: "A" }>;
	declare const failB: Effect.Effect<number, { readonly _tag: "B" }>;
	declare const withB: <A, E, R>(self: Effect.Effect<A, E, R>) => Effect.Effect<A, E | { readonly _tag: "B" }, R>;
`;

ruleTester.run("enforce-catch-at-error-source", rule, {
	valid: [
		{
			name: "allows catching on the expression that produces the error",
			code: /* ts */ `
				${preamble};
				const program = Effect.gen(function* () {
					return yield* failA.pipe(Effect.catchTag("A", () => Effect.succeed(0)));
				});
			`,
		},
		{
			name: "allows catching an error added by a later pipe step",
			code: /* ts */ `
				${preamble};
				const program = Effect.gen(function* () {
					return 1;
				}).pipe(
					withB,
					Effect.catchTag("B", () => Effect.succeed(0)),
				);
			`,
		},
		{
			name: "allows catching an error added by an earlier Effect.fn pipeable",
			code: /* ts */ `
				${preamble};
				const program = Effect.fn("program")(
					function* () {
						return 1;
					},
					withB,
					Effect.catchTag("B", () => Effect.succeed(0)),
				);
			`,
		},
		{
			name: "allows catching around an Effect.fn body that isn't a generator",
			code: /* ts */ `
				${preamble};
				const program = Effect.fn(
					() => failA,
					Effect.catchTag("A", () => Effect.succeed(0)),
				);
			`,
		},
	],
	invalid: [
		{
			name: "reports catchTag around Effect.gen",
			code: /* ts */ `
				${preamble};
				const program = Effect.gen(function* () {
					return yield* failA;
				}).pipe(Effect.catchTag("A", () => Effect.succeed(0)));
			`,
			errors: [{ messageId: "catchAtSource", data: { tags: "A" } }],
		},
		{
			name: "reports only the tags produced inside the generator",
			code: /* ts */ `
				${preamble};
				const program = Effect.gen(function* () {
					return yield* failA;
				}).pipe(
					withB,
					Effect.catchTag(["A", "B"], () => Effect.succeed(0)),
				);
			`,
			errors: [{ messageId: "catchAtSource", data: { tags: "A" } }],
		},
		{
			name: "reports catchTags around Effect.gen",
			code: /* ts */ `
				${preamble};
				const program = Effect.gen(function* () {
					yield* failA;

					return yield* failB;
				}).pipe(Effect.catchTags({ A: () => Effect.succeed(0), B: () => Effect.succeed(1) }));
			`,
			errors: [{ messageId: "catchAtSource", data: { tags: "A`, `B" } }],
		},
		{
			name: "reports catchTag as an Effect.fn pipeable",
			code: /* ts */ `
				${preamble};
				const program = Effect.fn("program")(
					function* () {
						return yield* failA;
					},
					Effect.catchTag("A", () => Effect.succeed(0)),
				);
			`,
			errors: [{ messageId: "catchAtSource", data: { tags: "A" } }],
		},
		{
			name: "reports catchTag as an Effect.fnUntraced pipeable",
			code: /* ts */ `
				${preamble};
				const program = Effect.fnUntraced(
					function* () {
						return yield* failA;
					},
					Effect.catchTag("A", () => Effect.succeed(0)),
				);
			`,
			errors: [{ messageId: "catchAtSource", data: { tags: "A" } }],
		},
	],
});
