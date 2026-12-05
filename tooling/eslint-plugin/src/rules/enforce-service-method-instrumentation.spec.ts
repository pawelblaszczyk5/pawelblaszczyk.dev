import { RuleTester } from "@typescript-eslint/rule-tester";
import path from "node:path";

import { rule } from "#src/rules/enforce-service-method-instrumentation.js";

const ruleTester = new RuleTester({
	languageOptions: {
		parserOptions: {
			projectService: { allowDefaultProject: ["file.ts"], defaultProject: "tsconfig.source.json" },
			tsconfigRootDir: path.resolve(import.meta.dirname, "../.."),
		},
	},
});

const preamble = /* ts */ `
	import { Context, Effect } from "effect";

	class Users extends Context.Service<
		Users,
		{
			readonly get: () => Effect.Effect<number>;
			readonly label: string;
			readonly cached: Effect.Effect<number>;
			readonly format: (value: number) => string;
			readonly "find-by-id": () => Effect.Effect<number>;
		}
	>()("Users") {}

	declare const Namespace: { readonly Users: typeof Users };
	const NotAService = { of: <T,>(value: T) => value };
	const getUser = () => Effect.succeed(1);
	const spanName = "Users.get";

	class Config extends Context.Service<Config, { readonly label: string; readonly cached: Effect.Effect<number> }>()(
		"Config",
	) {}

	declare const users: Users["Service"];
	declare const config: Config["Service"];
`;

const implementation = (get: string) =>
	`${preamble} Users.of({ get: ${get}, label: "Users", cached: Effect.succeed(1), format: String, "find-by-id": Effect.fn("Users.find-by-id")(function* () { return 1; }) });`;

ruleTester.run("enforce-service-method-instrumentation", rule, {
	valid: [
		{
			name: "allows the correct span name and ignores values that aren't Effect-returning functions",
			code: implementation(`Effect.fn("Users.get")(function* () { return 1; })`),
		},
		{
			name: "allows pipe functions passed to Effect.fn",
			code: implementation(`Effect.fn("Users.get")(function* () { return 1; }, Effect.orDie)`),
		},
		{
			name: "ignores `of` on values that aren't services",
			code: `${preamble} NotAService.of({ get: () => Effect.succeed(1) });`,
		},
		{
			name: "allows a referenced implementation without Effect-returning methods",
			code: `${preamble} Config.of(config);`,
		},
	],
	invalid: [
		{
			name: "instruments an unnamed generator callback",
			code: implementation(`Effect.fn(function* () { return 1; })`),
			errors: [{ messageId: "missing", data: { expected: "Users.get" } }],
			output: implementation(`Effect.fn("Users.get")(function* () { return 1; })`),
		},
		{
			name: "corrects a mismatched span name",
			code: implementation(`Effect.fn("Wrong.get")(function* () { return 1; })`),
			errors: [{ messageId: "mismatch", data: { actual: "Wrong.get", expected: "Users.get" } }],
			output: implementation(`Effect.fn("Users.get")(function* () { return 1; })`),
		},
		{
			name: "instruments Effect-returning arrow callbacks",
			code: implementation(`Effect.fn(() => Effect.succeed(1))`),
			errors: [{ messageId: "missing", data: { expected: "Users.get" } }],
			output: implementation(`Effect.fn("Users.get")(() => Effect.succeed(1))`),
		},
		{
			name: "instruments quoted method keys",
			code: `${preamble} Users.of({ get: Effect.fn("Users.get")(function* () { return 1; }), label: "Users", cached: Effect.succeed(1), format: String, "find-by-id": Effect.fn(function* () { return 1; }) });`,
			errors: [{ messageId: "missing", data: { expected: "Users.find-by-id" } }],
			output: implementation(`Effect.fn("Users.get")(function* () { return 1; })`),
		},
		{
			name: "uses the last segment of a member expression receiver",
			code: `${preamble} Namespace.Users.of({ get: Effect.fn(function* () { return 1; }), label: "Users", cached: Effect.succeed(1), format: String, "find-by-id": Effect.fn("Users.find-by-id")(function* () { return 1; }) });`,
			errors: [{ messageId: "missing", data: { expected: "Users.get" } }],
			output: `${preamble} Namespace.Users.of({ get: Effect.fn("Users.get")(function* () { return 1; }), label: "Users", cached: Effect.succeed(1), format: String, "find-by-id": Effect.fn("Users.find-by-id")(function* () { return 1; }) });`,
		},
		{
			name: "reports a non-literal span name",
			code: implementation(`Effect.fn(spanName)(function* () { return 1; })`),
			errors: [{ messageId: "nonLiteral", data: { expected: "Users.get" } }],
		},
		{
			name: "reports a plain function",
			code: implementation(`() => Effect.succeed(1)`),
			errors: [{ messageId: "notEffectFn", data: { expected: "Users.get" } }],
		},
		{
			name: "reports a referenced implementation",
			code: implementation(`getUser`),
			errors: [{ messageId: "notEffectFn", data: { expected: "Users.get" } }],
		},
		{
			name: "reports Effect.fnUntraced",
			code: implementation(`Effect.fnUntraced(function* () { return 1; })`),
			errors: [{ messageId: "notEffectFn", data: { expected: "Users.get" } }],
		},
		{
			name: "reports a referenced implementation of the whole service",
			code: `${preamble} Users.of(users);`,
			errors: [{ messageId: "notObjectLiteral", data: { service: "Users" } }],
		},
		{
			name: "reports method syntax",
			code: `${preamble} Users.of({ get() { return Effect.succeed(1); }, label: "Users", cached: Effect.succeed(1), format: String, "find-by-id": Effect.fn("Users.find-by-id")(function* () { return 1; }) });`,
			errors: [{ messageId: "notEffectFn", data: { expected: "Users.get" } }],
		},
	],
});
