import { RuleTester } from "@typescript-eslint/rule-tester";

import { rule } from "#src/rules/enforce-comment-conventions.js";

const ruleTester = new RuleTester({ linterOptions: { reportUnusedDisableDirectives: "off" } });

ruleTester.run("enforce-comment-conventions", rule, {
	valid: [
		{ name: "allows notes", code: "// NOTE Chrome protects autofill colors.\nconst value = 1;" },
		{
			name: "allows todos with a future date",
			code: "// TODO [2999-01-01] Remove the legacy endpoint\nconst value = 1;",
		},
		{ name: "allows JSDoc", code: "/**\n * Describes the value.\n */\nconst value = 1;" },
		{ name: "allows single-line JSDoc", code: "/** @type {number} */\nconst value = 1;" },
		{
			name: "allows ESLint line directives",
			code: "// eslint-disable-next-line no-console -- reason\nconsole.log(1);",
		},
		{
			name: "allows ESLint block directives",
			code: "/* eslint-disable no-console -- reason */\nconsole.log(1);\n/* eslint-enable no-console -- reason */",
		},
		{ name: "allows TypeScript directives", code: "// @ts-expect-error - untyped module\nimport value from 'module';" },
		{
			name: "allows Effect diagnostics directives",
			code: "// @effect-diagnostics-next-line strictEffectProvide:off -- per-request layer\nconst value = provide(layer);",
		},
		{ name: "allows cspell directives", code: "// cspell:ignore pawelblaszczyk\n// cspell:disable\nconst value = 1;" },
		{ name: "allows prettier directives", code: "// prettier-ignore\nconst value = [1,2];" },
		{ name: "allows embedded language tags", code: "const code = /* ts */ `const value = 1;`;" },
	],
	invalid: [
		{
			name: "reports plain line comments",
			code: "// Explains the value\nconst value = 1;",
			errors: [{ messageId: "invalidComment" }],
		},
		{
			name: "reports plain block comments",
			code: "/* Explains the value */\nconst value = 1;",
			errors: [{ messageId: "invalidComment" }],
		},
		{
			name: "reports block notes",
			code: "/* NOTE Explains the value */\nconst value = 1;",
			errors: [{ messageId: "invalidComment" }],
		},
		{
			name: "reports note continuation lines",
			code: "// NOTE Explains the value\n// and continues here\nconst value = 1;",
			errors: [{ messageId: "invalidComment", line: 2 }],
		},
		{
			name: "reports lowercase notes",
			code: "// note Explains the value\nconst value = 1;",
			errors: [{ messageId: "invalidComment" }],
		},
		{
			name: "reports notes with a colon",
			code: "// NOTE: Explains the value\nconst value = 1;",
			errors: [{ messageId: "invalidComment" }],
		},
		{
			name: "reports notes without a leading space",
			code: "//NOTE Explains the value\nconst value = 1;",
			errors: [{ messageId: "invalidComment" }],
		},
		{ name: "reports empty notes", code: "// NOTE\nconst value = 1;", errors: [{ messageId: "invalidComment" }] },
		{
			name: "reports todos without a date",
			code: "// TODO Remove the legacy endpoint\nconst value = 1;",
			errors: [{ messageId: "invalidComment" }],
		},
		{
			name: "reports todos with a colon",
			code: "// TODO [2999-01-01]: Remove the legacy endpoint\nconst value = 1;",
			errors: [{ messageId: "invalidComment" }],
		},
		{
			name: "reports fixme comments",
			code: "// FIXME [2999-01-01] Remove the legacy endpoint\nconst value = 1;",
			errors: [{ messageId: "invalidComment" }],
		},
		{
			name: "reports todos with an invalid date",
			code: "// TODO [2999-02-30] Remove the legacy endpoint\nconst value = 1;",
			errors: [{ messageId: "invalidTodoDate", data: { date: "2999-02-30" } }],
		},
		{
			name: "reports expired todos",
			code: "// TODO [2000-01-01] Remove the legacy endpoint\nconst value = 1;",
			errors: [{ messageId: "expiredTodo", data: { date: "2000-01-01" } }],
		},
		{
			name: "reports unknown directives",
			code: "// eslint-disable no-console\nconsole.log(1);",
			errors: [{ messageId: "invalidComment" }],
		},
		{
			name: "reports unknown embedded language tags",
			code: "const code = /* css */ `color: red;`;",
			errors: [{ messageId: "invalidComment" }],
		},
	],
});
