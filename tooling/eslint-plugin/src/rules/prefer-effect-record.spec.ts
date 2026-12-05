import { RuleTester } from "@typescript-eslint/rule-tester";
import path from "node:path";

import { rule } from "#src/rules/prefer-effect-record.js";

const ruleTester = new RuleTester({
	languageOptions: {
		parserOptions: {
			projectService: { allowDefaultProject: ["file.ts"], defaultProject: "tsconfig.source.json" },
			tsconfigRootDir: path.resolve(import.meta.dirname, "../.."),
		},
	},
});

ruleTester.run("prefer-effect-record", rule, {
	valid: [
		{
			name: "allows Effect Record and Struct helpers",
			code: /* ts */ `
				import { Record, Struct } from "effect";
				const entries = Record.toEntries({ value: 1 });
				const keys = Struct.keys({ value: 1 });
			`,
		},
		{
			name: "allows a shadowed Object binding",
			code: /* ts */ `
				function collect(Object: { keys: (value: object) => Array<string> }) {
					return Object.keys({ value: 1 });
				}
			`,
		},
		{
			name: "allows custom objects with Object utility method names",
			code: /* ts */ `
				const dictionary = { entries: () => [["value", 1]] };
				dictionary.entries();
			`,
		},
		{
			name: "allows Object methods without a configured replacement",
			code: /* ts */ ` const value = Object.freeze({ value: 1 }); `,
		},
	],
	invalid: [
		{
			name: "suggests Record toEntries",
			code: /* ts */ ` const entries = Object.entries({ value: 1 }); `,
			errors: [{ messageId: "preferEffectRecord", data: { method: "entries", replacement: "Record.toEntries" } }],
			output: null,
		},
		{
			name: "suggests Record or Struct for keys",
			code: /* ts */ ` const keys = Object.keys({ value: 1 }); `,
			errors: [
				{ messageId: "preferEffectRecord", data: { method: "keys", replacement: "Record.keys or Struct.keys" } },
			],
			output: null,
		},
		{
			name: "suggests Record values",
			code: /* ts */ ` const values = Object.values({ value: 1 }); `,
			errors: [{ messageId: "preferEffectRecord", data: { method: "values", replacement: "Record.values" } }],
			output: null,
		},
		{
			name: "suggests Record fromEntries",
			code: /* ts */ ` const value = Object.fromEntries([["value", 1]]); `,
			errors: [{ messageId: "preferEffectRecord", data: { method: "fromEntries", replacement: "Record.fromEntries" } }],
			output: null,
		},
		{
			name: "suggests Record has",
			code: /* ts */ ` const exists = Object.hasOwn({ value: 1 }, "value"); `,
			errors: [{ messageId: "preferEffectRecord", data: { method: "hasOwn", replacement: "Record.has" } }],
			output: null,
		},
		{
			name: "reports string literal computed access",
			code: /* ts */ ` const entries = Object["entries"]({ value: 1 }); `,
			errors: [{ messageId: "preferEffectRecord", data: { method: "entries", replacement: "Record.toEntries" } }],
			output: null,
		},
		{
			name: "reports computed access through a constant key",
			code: /* ts */ `
				const method = "values";
				const values = Object[method]({ value: 1 });
			`,
			errors: [{ messageId: "preferEffectRecord", data: { method: "values", replacement: "Record.values" } }],
			output: null,
		},
		{
			name: "reports destructured utilities",
			code: /* ts */ ` const { entries: collectEntries } = Object; `,
			errors: [{ messageId: "preferEffectRecord", data: { method: "entries", replacement: "Record.toEntries" } }],
			output: null,
		},
	],
});
