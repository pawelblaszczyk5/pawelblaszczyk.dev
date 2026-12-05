import { RuleTester } from "@typescript-eslint/rule-tester";
import path from "node:path";

import { rule } from "#src/rules/prefer-effect-string.js";

const ruleTester = new RuleTester({
	languageOptions: {
		parserOptions: {
			projectService: { allowDefaultProject: ["file.ts"], defaultProject: "tsconfig.source.json" },
			tsconfigRootDir: path.resolve(import.meta.dirname, "../.."),
		},
	},
});

ruleTester.run("prefer-effect-string", rule, {
	valid: [
		{
			name: "allows Effect String helpers",
			code: /* ts */ `
				import { String } from "effect";
				const value = String.trim(" hello ");
			`,
		},
		{
			name: "allows custom methods with native string method names",
			code: /* ts */ `
				const value = { trim: () => "hello" };
				value.trim();
			`,
		},
		{
			name: "allows unrelated string properties",
			code: /* ts */ `
				const value = "hello";
				const length = value.length;
			`,
		},
	],
	invalid: [
		{
			name: "reports native trim calls",
			code: /* ts */ ` const value = " hello ".trim(); `,
			errors: [{ messageId: "preferEffectString", data: { method: "trim", replacement: "trim" } }],
			output: null,
		},
		{
			name: "reports string literal computed access",
			code: /* ts */ ` const value = " hello "["trim"](); `,
			errors: [{ messageId: "preferEffectString", data: { method: "trim", replacement: "trim" } }],
			output: null,
		},
		{
			name: "reports computed access through a constant key",
			code: /* ts */ `
				const method = "trim";
				const value = " hello "[method]();
			`,
			errors: [{ messageId: "preferEffectString", data: { method: "trim", replacement: "trim" } }],
			output: null,
		},
		{
			name: "reports destructured methods",
			code: /* ts */ ` const { trim: trimValue } = " hello "; `,
			errors: [{ messageId: "preferEffectString", data: { method: "trim", replacement: "trim" } }],
			output: null,
		},
		{
			name: "reports optional access on nullable strings",
			code: /* ts */ `
				function normalize(value: string | undefined) {
					return value?.toLowerCase();
				}
			`,
			errors: [{ messageId: "preferEffectString", data: { method: "toLowerCase", replacement: "toLowerCase" } }],
			output: null,
		},
		{
			name: "reports method references without calls",
			code: /* ts */ ` const trim = " hello ".trim; `,
			errors: [{ messageId: "preferEffectString", data: { method: "trim", replacement: "trim" } }],
			output: null,
		},
		{
			name: "suggests trimStart for trimLeft",
			code: /* ts */ ` const value = " hello ".trimLeft(); `,
			errors: [{ messageId: "preferEffectString", data: { method: "trimLeft", replacement: "trimStart" } }],
			output: null,
		},
		{
			name: "suggests trimEnd for trimRight",
			code: /* ts */ ` const value = " hello ".trimRight(); `,
			errors: [{ messageId: "preferEffectString", data: { method: "trimRight", replacement: "trimEnd" } }],
			output: null,
		},
	],
});
