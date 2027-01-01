import js from "@eslint/js";
import tseslint from "typescript-eslint";
import fp from "eslint-plugin-fp";
import importX from "eslint-plugin-import-x";
import gitignore from "eslint-config-flat-gitignore";
import unicorn from "eslint-plugin-unicorn";
import perfectionist from "eslint-plugin-perfectionist";
import regexpPlugin from "eslint-plugin-regexp";
import promise from "eslint-plugin-promise";
import noSecrets from "eslint-plugin-no-secrets";
import deMorgan from "eslint-plugin-de-morgan";
import { defineConfig } from "eslint/config";
import internal from "@pawelblaszczyk.dev/eslint-plugin";
import comments from "@eslint-community/eslint-plugin-eslint-comments/configs";

const banExtension = (extension, message = `Unexpected use of file extension (.${extension})`) => {
	const literalAttributeMatcher = `Literal[value=/\\.${extension}$/]`;
	return [
		{
			// import foo from 'bar.xxx';
			selector: `ImportDeclaration > ${literalAttributeMatcher}.source`,
			message,
		},
		{
			// export { foo } from 'bar.xxx';
			selector: `ExportNamedDeclaration > ${literalAttributeMatcher}.source`,
			message,
		},
		{
			// export * from 'bar.xxx';
			selector: `ExportAllDeclaration > ${literalAttributeMatcher}.source`,
			message,
		},
		{
			// const foo = import('bar.xxx');
			selector: `ImportExpression > ${literalAttributeMatcher}.source`,
			message,
		},
		{
			// type Foo = typeof import('bar.xxx');
			selector: `TSImportType > ${literalAttributeMatcher}.source`,
			message,
		},
		{
			// const foo = require('foo.xxx');
			selector: `CallExpression[callee.name = "require"] > ${literalAttributeMatcher}.arguments`,
			message,
		},
	];
};

export default defineConfig({
	name: "pawelblaszczyk.dev/core",
	files: ["**/*.{ts,tsx,js,jsx}"],
	linterOptions: { reportUnusedDisableDirectives: "error", reportUnusedInlineConfigs: "error" },
	plugins: { fp, "import-x": importX, "no-secrets": noSecrets },
	settings: { "import-x/extensions": [".ts", ".tsx", ".js"], "import-x/resolver": { typescript: true, node: true } },
	extends: [
		gitignore(),
		js.configs.recommended,
		tseslint.configs.strictTypeChecked,
		tseslint.configs.stylisticTypeChecked,
		comments.recommended,
		unicorn.configs.recommended,
		perfectionist.configs["recommended-natural"],
		regexpPlugin.configs.recommended,
		promise.configs["flat/recommended"],
		deMorgan.configs.recommended,
		internal.configs.recommended,
	],
	rules: {
		// builtin overrides
		"arrow-body-style": ["error", "as-needed"],
		curly: ["error", "all"],
		"default-case-last": "error",
		eqeqeq: "error",
		"linebreak-style": ["error", "unix"],
		"logical-assignment-operators": ["error", "always", { enforceForIfStatements: true }],
		"no-alert": "error",
		"no-console": "error",
		"no-div-regex": "error",
		"no-else-return": ["error", { allowElseIf: false }],
		"no-eval": "error",
		"no-extend-native": "error",
		"no-floating-decimal": "error",
		"no-implicit-coercion": "error",
		"no-mixed-spaces-and-tabs": "off",
		"no-nested-ternary": "error",
		"no-param-reassign": "error",
		"no-plusplus": "error",
		"no-promise-executor-return": "error",
		"no-regex-spaces": "error",
		"no-restricted-syntax": [
			"error",
			{
				message: "Use #private instead of TS accessibility modifier",
				selector: ':matches(PropertyDefinition, MethodDefinition)[accessibility="private"]',
			},
			...banExtension("ts"),
			...banExtension("tsx"),
			...banExtension(
				"(?:avif|jpe?g|png|webp)(?:\\?(?!(?:responsive|url)$).*)?",
				"Import raster images with ?responsive. Use ?url only when an unprocessed URL is needed.",
			),
		],
		"no-return-assign": "error",
		"no-self-compare": "error",
		"no-sequences": "error",
		"no-template-curly-in-string": "error",
		"no-undef": "off",
		"no-undef-init": "error",
		"no-underscore-dangle": ["error", { allow: ["_tag"] }],
		"no-unneeded-ternary": "error",
		"no-useless-call": "error",
		"no-useless-computed-key": "error",
		"no-useless-concat": "error",
		"no-var": "error",
		"object-shorthand": ["error", "always"],
		"one-var": ["error", "never"],
		"one-var-declaration-per-line": "error",
		"operator-assignment": ["error", "always"],
		"prefer-const": "error",
		"prefer-exponentiation-operator": "error",
		"prefer-object-has-own": "error",
		"prefer-promise-reject-errors": "error",
		"prefer-regex-literals": ["error", { disallowRedundantWrapping: true }],
		"prefer-rest-params": "error",
		"prefer-template": "error",
		"preserve-caught-error": ["error", { requireCatchParameter: true }],
		"quote-props": ["error", "as-needed", { numbers: true }],
		radix: "error",
		"require-atomic-updates": "error",
		"require-unicode-regexp": "error",
		"require-yield": "off",
		"symbol-description": "error",
		yoda: ["error", "never"],

		// typescript-eslint overrides
		"@typescript-eslint/array-type": ["error", { default: "generic", readonly: "generic" }],
		"@typescript-eslint/consistent-type-definitions": ["error", "interface"],
		"@typescript-eslint/consistent-type-exports": ["error", { fixMixedExportsWithInlineTypeSpecifier: true }],
		"@typescript-eslint/consistent-type-imports": [
			"error",
			{ disallowTypeAnnotations: false, fixStyle: "separate-type-imports", prefer: "type-imports" },
		],
		"@typescript-eslint/default-param-last": "error",
		"@typescript-eslint/method-signature-style": ["error", "property"],
		"@typescript-eslint/no-empty-object-type": ["error", { allowInterfaces: "with-single-extends" }],
		"@typescript-eslint/no-explicit-any": "off",
		"@typescript-eslint/no-misused-promises": ["error", { checksVoidReturn: false }],
		"@typescript-eslint/no-restricted-imports": [
			"error",
			{ patterns: [{ regex: "^\\.", message: "Don't use relative imports" }] },
		],
		"@typescript-eslint/no-unnecessary-type-parameters": "error",
		"@typescript-eslint/no-unused-vars": ["error", { ignoreRestSiblings: true }],
		"@typescript-eslint/no-use-before-define": [
			"error",
			{
				allowNamedExports: false,
				classes: true,
				enums: true,
				functions: true,
				ignoreTypeReferences: false,
				typedefs: true,
				variables: true,
			},
		],
		"@typescript-eslint/no-useless-empty-export": "error",
		"@typescript-eslint/promise-function-async": "error",
		"@typescript-eslint/restrict-template-expressions": "error",
		"@typescript-eslint/only-throw-error": "error",
		"@typescript-eslint/no-invalid-void-type": "off",

		// @eslint-community/eslint-comments overrides
		"@eslint-community/eslint-comments/disable-enable-pair": ["error", { allowWholeFile: true }],
		"@eslint-community/eslint-comments/no-unused-disable": "error",
		"@eslint-community/eslint-comments/require-description": "error",

		// fp
		"fp/no-arguments": "error",
		"fp/no-delete": "error",
		"fp/no-mutating-assign": "error",
		"fp/no-valueof-field": "error",

		// import-x
		"import-x/avoid-re-export-all": "error",
		"import-x/consistent-type-specifier-style": ["error", "prefer-top-level"],
		"import-x/export": "error",
		"import-x/first": "error",
		"import-x/newline-after-import": "error",
		"import-x/no-cycle": "error",
		"import-x/no-duplicates": ["error", { considerQueryString: true }],
		"import-x/no-extraneous-dependencies": "error",
		"import-x/no-mutable-exports": "error",
		"import-x/no-named-as-default": "error",
		"import-x/no-default-export": "error",

		// unicorn overrides
		"unicorn/expiring-todo-comments": "off",
		"unicorn/import-style": ["error", { extendDefaultStyles: false }],
		"unicorn/no-array-reduce": "off",
		"unicorn/no-for-each": "off",
		"unicorn/no-null": "off",
		"unicorn/no-nested-ternary": "off",
		"unicorn/no-useless-undefined": "off",
		"unicorn/numeric-separators-style": [
			"error",
			{
				binary: { groupLength: 4, minimumDigits: 0 },
				hexadecimal: { groupLength: 2, minimumDigits: 0 },
				number: { groupLength: 3, minimumDigits: 4 },
				octal: { groupLength: 4, minimumDigits: 0 },
				onlyIfContainsSeparator: false,
			},
		],
		"unicorn/name-replacements": "off",
		"unicorn/require-post-message-target-origin": "error",
		"unicorn/no-unused-properties": "error",
		"unicorn/throw-new-error": "off",
		"unicorn/no-array-callback-reference": "off",
		"unicorn/no-array-method-this-argument": "off",
		"unicorn/prefer-native-coercion-functions": "off",
		"unicorn/prefer-string-coercion": "off",
		"unicorn/prefer-await": "off",
		"unicorn/prefer-array-flat": "off",
		"unicorn/number-literal-case": "off",
		"unicorn/max-nested-calls": "off",
		"unicorn/consistent-function-style": [
			"error",
			{
				default: "arrow-function",
				namedFunctions: "arrow-function",
				namedExports: "arrow-function",
				callbacks: "arrow-function",
				objectProperties: "arrow-function",
				reassignedVariables: "arrow-function",
				typedVariables: "arrow-function",
			},
		],
		"unicorn/consistent-function-scoping": "off",
		"unicorn/no-non-function-verb-prefix": "off",
		"unicorn/prefer-includes-over-repeated-comparisons": "off",
		"unicorn/consistent-boolean-name": "off",
		"unicorn/prefer-ternary": "off",
		"unicorn/consistent-class-member-order": "off",
		"unicorn/prefer-combined-guards": "off",
		"unicorn/prefer-minimal-ternary": "off",
		"unicorn/prefer-smaller-scope": "off",
		"unicorn/prefer-spread": "off",
		// NOTE covered by @typescript-eslint/prefer-regexp-exec
		"unicorn/prefer-regexp-exec": "off",

		// perfectionist overrides
		"perfectionist/sort-modules": "off",
		"perfectionist/sort-imports": [
			"error",
			{
				groups: [
					"type-import",
					["value-builtin", "value-external"],
					"type-monorepo",
					"value-monorepo",
					"type-internal",
					"value-internal",
					["type-parent", "type-sibling", "type-index"],
					["value-parent", "value-sibling", "value-index"],
					"side-effect",
					"style",
					"unknown",
				],
				internalPattern: ["#.*"],
				order: "asc",
				type: "natural",
				customGroups: [
					{ groupName: "type-monorepo", modifiers: ["type"], elementNamePattern: "@pawelblaszczyk.dev/.*" },
					{ groupName: "value-monorepo", elementNamePattern: "@pawelblaszczyk.dev/.*" },
				],
			},
		],
		"perfectionist/sort-objects": ["error", { type: "natural", order: "asc" }],

		// no-secrets
		"no-secrets/no-secrets": ["error", { tolerance: 4.5 }],
	},
});
