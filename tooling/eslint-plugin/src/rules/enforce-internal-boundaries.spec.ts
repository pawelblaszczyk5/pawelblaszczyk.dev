import { RuleTester } from "@typescript-eslint/rule-tester";

import { rule } from "#src/rules/enforce-internal-boundaries.js";

const ruleTester = new RuleTester();

ruleTester.run("enforce-internal-boundaries", rule, {
	valid: [
		{
			name: "allows imports from a file next to the internal directory",
			filename: "src/modules/pricing/manager.ts",
			code: /* ts */ ` import { PricingStore } from "#src/modules/pricing/internal/store.js"; `,
		},
		{
			name: "allows imports from inside the internal directory",
			filename: "src/modules/pricing/internal/queries/select.ts",
			code: /* ts */ ` import { PricingStore } from "#src/modules/pricing/internal/store.js"; `,
		},
		{
			name: "allows imports from a deeper subtree of the boundary",
			filename: "src/primitives/select/mod.tsx",
			code: /* ts */ ` import { ListBoxPopover } from "#src/internal/list-box/popover.jsx"; `,
		},
		{
			name: "allows nested internal imports from under the deepest boundary",
			filename: "src/modules/pricing/internal/storage/store.ts",
			code: /* ts */ ` import { query } from "#src/modules/pricing/internal/storage/internal/sql.js"; `,
		},
		{
			name: "allows re-exports from a file next to the internal directory",
			filename: "src/primitives/field/mod.tsx",
			code: /* ts */ ` export { FieldError } from "#src/primitives/field/internal/field-error.jsx"; `,
		},
		{
			name: "allows imports without an internal element",
			filename: "src/modules/appointment/manager.ts",
			code: /* ts */ ` import { PricingManager } from "#src/modules/pricing/manager.js"; `,
		},
		{
			name: "allows path elements that only contain the word internal",
			filename: "src/modules/appointment/manager.ts",
			code: /* ts */ ` import { value } from "#src/modules/pricing/internals/value.js"; `,
		},
		{
			name: "ignores package specifiers",
			filename: "src/modules/appointment/manager.ts",
			code: /* ts */ ` import { value } from "some-package/internal/value.js"; `,
		},
		{
			name: "compares against the package src when a parent directory is also named src",
			filename: "/home/dev/src/pawelblaszczyk.dev/apps/platform-api/src/modules/pricing/manager.ts",
			code: /* ts */ ` import { PricingStore } from "#src/modules/pricing/internal/store.js"; `,
		},
		{
			name: "allows modules whose name only starts with internal",
			filename: "src/modules/pricing/internals.ts",
			code: /* ts */ ` export const value = 1; `,
		},
	],
	invalid: [
		{
			name: "reports imports from another module's internal directory",
			filename: "src/modules/appointment/manager.ts",
			code: /* ts */ ` import { PricingStore } from "#src/modules/pricing/internal/store.js"; `,
			errors: [
				{
					data: { boundary: "src/modules/pricing", specifier: "#src/modules/pricing/internal/store.js" },
					messageId: "internalImport",
				},
			],
			output: null,
		},
		{
			name: "reports imports from a directory whose name only starts with the boundary",
			filename: "src/modules/pricing-rules/manager.ts",
			code: /* ts */ ` import { PricingStore } from "#src/modules/pricing/internal/store.js"; `,
			errors: [{ messageId: "internalImport" }],
			output: null,
		},
		{
			name: "reports nested internal imports from outside the deepest boundary",
			filename: "src/modules/pricing/manager.ts",
			code: /* ts */ ` import { query } from "#src/modules/pricing/internal/storage/internal/sql.js"; `,
			errors: [
				{
					data: {
						boundary: "src/modules/pricing/internal/storage",
						specifier: "#src/modules/pricing/internal/storage/internal/sql.js",
					},
					messageId: "internalImport",
				},
			],
			output: null,
		},
		{
			name: "reports type-only imports",
			filename: "src/modules/appointment/manager.ts",
			code: /* ts */ ` import type { PricingRow } from "#src/modules/pricing/internal/store.js"; `,
			errors: [{ messageId: "internalImport" }],
			output: null,
		},
		{
			name: "reports named re-exports",
			filename: "src/modules/appointment/manager.ts",
			code: /* ts */ ` export { PricingStore } from "#src/modules/pricing/internal/store.js"; `,
			errors: [{ messageId: "internalImport" }],
			output: null,
		},
		{
			name: "reports namespace re-exports",
			filename: "src/modules/appointment/manager.ts",
			code: /* ts */ ` export * from "#src/modules/pricing/internal/store.js"; `,
			errors: [{ messageId: "internalImport" }],
			output: null,
		},
		{
			name: "reports dynamic imports",
			filename: "src/modules/appointment/manager.ts",
			code: /* ts */ ` const module = await import("#src/modules/pricing/internal/store.js"); `,
			errors: [{ messageId: "internalImport" }],
			output: null,
		},
		{
			name: "reports imports from files outside src",
			filename: "vite.config.ts",
			code: /* ts */ ` import { PricingStore } from "#src/modules/pricing/internal/store.js"; `,
			errors: [
				{
					data: { boundary: "src/modules/pricing", specifier: "#src/modules/pricing/internal/store.js" },
					messageId: "internalImport",
				},
			],
			output: null,
		},
		{
			name: "reports modules named internal",
			filename: "src/modules/pricing/internal.ts",
			code: /* ts */ ` export const value = 1; `,
			errors: [{ messageId: "internalModuleName" }],
			output: null,
		},
		{
			name: "reports modules named internal with additional extensions",
			filename: "src/modules/pricing/internal.spec.ts",
			code: /* ts */ ` export const value = 1; `,
			errors: [{ messageId: "internalModuleName" }],
			output: null,
		},
	],
});
