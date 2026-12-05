import { RuleTester } from "@typescript-eslint/rule-tester";

import { rule } from "#src/rules/enforce-blank-line-after-declaration.js";

const ruleTester = new RuleTester();

ruleTester.run("enforce-blank-line-after-declaration", rule, {
	valid: [
		{
			name: "allows an existing blank line",
			code: /* ts */ `
				const value = 1;

				use(value);
			`,
		},
		{
			name: "allows consecutive declarations",
			code: /* ts */ `
				const first = 1;
				let second = 2;
				var third = 3;

				use(first, second, third);
			`,
		},
		{
			name: "allows the last declaration in a block",
			code: /* ts */ `
				function run() {
					const value = 1;
				}
			`,
		},
	],
	invalid: [
		{
			name: "inserts a missing blank line",
			code: /* ts */ `
				const value = 1;
				use(value);
			`,
			errors: [{ messageId: "missingBlankLine" }],
			output: /* ts */ `
				const value = 1;

				use(value);
			`,
		},
		{
			name: "inserts a blank line between statements on the same line",
			// prettier-ignore
			code: /* ts */ `const value = 1; use(value);`,
			errors: [{ messageId: "missingBlankLine" }],
			output: "const value = 1;\n\n use(value);",
		},
		{
			name: "handles exported declarations",
			code: /* ts */ `
				export const value = 1;
				use(value);
			`,
			errors: [{ messageId: "missingBlankLine" }],
			output: /* ts */ `
				export const value = 1;

				use(value);
			`,
		},
		{
			name: "handles nested blocks",
			code: /* ts */ `
				function run() {
					const value = 1;
					return value;
				}
			`,
			errors: [{ messageId: "missingBlankLine" }],
			output: /* ts */ `
				function run() {
					const value = 1;

					return value;
				}
			`,
		},
		{
			name: "handles switch cases",
			code: /* ts */ `
				switch (action) {
					case "read":
						const value = 1;
						use(value);
						break;
				}
			`,
			errors: [{ messageId: "missingBlankLine" }],
			output: /* ts */ `
				switch (action) {
					case "read":
						const value = 1;

						use(value);
						break;
				}
			`,
		},
		{
			name: "preserves trailing comments",
			code: /* ts */ `
				const value = 1; // Keep this explanation.
				use(value);
			`,
			errors: [{ messageId: "missingBlankLine" }],
			output: /* ts */ `
				const value = 1; // Keep this explanation.

				use(value);
			`,
		},
		{
			name: "preserves CRLF line endings",
			code: "const value = 1;\r\nuse(value);",
			errors: [{ messageId: "missingBlankLine" }],
			output: "const value = 1;\r\n\r\nuse(value);",
		},
	],
});
