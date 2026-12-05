import { RuleTester } from "@typescript-eslint/rule-tester";

import { rule } from "#src/rules/no-index-file.js";

const ruleTester = new RuleTester();

ruleTester.run("no-index-file", rule, {
	valid: [
		{ name: "allows mod files", filename: "src/mod.ts", code: /* ts */ ` export const value = 1; ` },
		{ name: "allows index spec files", filename: "src/index.spec.ts", code: /* ts */ ` export const value = 1; ` },
		{
			name: "allows a directory named index",
			filename: "src/index/component.ts",
			code: /* ts */ ` export const value = 1; `,
		},
	],
	invalid: [
		{
			name: "reports index files",
			code: /* ts */ ` export const value = 1; `,
			errors: [{ messageId: "noIndexFile" }],
			filename: "index.ts",
			output: null,
		},
		{
			name: "reports nested index files",
			filename: "src/components/index.ts",
			code: /* ts */ ` export const value = 1; `,
			errors: [{ messageId: "noIndexFile" }],
			output: null,
		},
		{
			name: "reports index files with the tsx extension",
			filename: "src/index.tsx",
			code: /* ts */ ` export const value = 1; `,
			errors: [{ messageId: "noIndexFile" }],
			output: null,
		},
		{
			name: "reports index files with the js extension",
			filename: "src/index.js",
			code: /* ts */ ` export const value = 1; `,
			errors: [{ messageId: "noIndexFile" }],
			output: null,
		},
	],
});
