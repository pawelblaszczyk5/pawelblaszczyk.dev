import { RuleTester } from "@typescript-eslint/rule-tester";

import { rule } from "#src/rules/prefer-effect-predicate.js";

const ruleTester = new RuleTester();

ruleTester.run("prefer-effect-predicate", rule, {
	valid: [
		{
			name: "allows comparisons against a parameter named undefined",
			code: /* ts */ `
				function check(value: unknown, undefined: unknown) {
					value === undefined;
					undefined != value;
				}
			`,
		},
		{
			name: "allows comparisons against a local named undefined",
			code: /* ts */ `
				function check(value: unknown) {
					const undefined = 42;
					value !== undefined;
					undefined == value;
				}
			`,
		},
		{
			name: "allows comparisons against similarly named properties and strings",
			code: /* ts */ `
				function check(value: unknown, other: { undefined: unknown }) {
					value === other.undefined;
					value === "undefined";
					value === "null";
				}
			`,
		},
		{
			name: "allows unrelated comparison operators",
			code: /* ts */ `
				function check(value: unknown) {
					value > null;
					undefined < value;
				}
			`,
		},
		{
			name: "allows safe typeof checks on undeclared globals",
			code: /* ts */ ` typeof optionalGlobal === "undefined"; `,
		},
		{
			name: "allows safe typeof checks on ambient variables",
			code: /* ts */ `
				declare const optionalGlobal: unknown;
				typeof optionalGlobal === "undefined";
			`,
		},
		{
			name: "allows safe typeof checks on ambient functions",
			code: /* ts */ `
				declare function optionalFunction(): void;
				typeof optionalFunction === "function";
			`,
		},
		{
			name: "allows object comparisons without an equivalent primitive guard",
			code: /* ts */ `
				function check(value: unknown) {
					return typeof value === "object";
				}
			`,
		},
		{
			name: "allows private field brand checks",
			code: /* ts */ `
				class Box {
					#value = 1;
					contains(value: object) {
						return #value in value;
					}
				}
			`,
		},
	],
	invalid: [
		{
			name: "suggests isUndefined for strict equality in either direction",
			code: /* ts */ `
				function check(value: unknown) {
					value === undefined;
					undefined === value;
				}
			`,
			errors: [
				{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isUndefined(...)" } },
				{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isUndefined(...)" } },
			],
			output: null,
		},
		{
			name: "suggests isNotUndefined for strict inequality in either direction",
			code: /* ts */ `
				function check(value: unknown) {
					value !== undefined;
					undefined !== value;
				}
			`,
			errors: [
				{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isNotUndefined(...)" } },
				{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isNotUndefined(...)" } },
			],
			output: null,
		},
		{
			name: "suggests isNull for strict equality in either direction",
			code: /* ts */ `
				function check(value: unknown) {
					value === null;
					null === value;
				}
			`,
			errors: [
				{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isNull(...)" } },
				{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isNull(...)" } },
			],
			output: null,
		},
		{
			name: "suggests isNotNull for strict inequality in either direction",
			code: /* ts */ `
				function check(value: unknown) {
					value !== null;
					null !== value;
				}
			`,
			errors: [
				{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isNotNull(...)" } },
				{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isNotNull(...)" } },
			],
			output: null,
		},
		{
			name: "suggests isNullish for loose null equality in either direction",
			code: /* ts */ `
				function check(value: unknown) {
					value == null;
					null == value;
				}
			`,
			errors: [
				{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isNullish(...)" } },
				{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isNullish(...)" } },
			],
			output: null,
		},
		{
			name: "suggests isNotNullish for loose null inequality in either direction",
			code: /* ts */ `
				function check(value: unknown) {
					value != null;
					null != value;
				}
			`,
			errors: [
				{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isNotNullish(...)" } },
				{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isNotNullish(...)" } },
			],
			output: null,
		},
		{
			name: "suggests isNullish for loose undefined equality in either direction",
			code: /* ts */ `
				function check(value: unknown) {
					value == undefined;
					undefined == value;
				}
			`,
			errors: [
				{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isNullish(...)" } },
				{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isNullish(...)" } },
			],
			output: null,
		},
		{
			name: "suggests isNotNullish for loose undefined inequality in either direction",
			code: /* ts */ `
				function check(value: unknown) {
					value != undefined;
					undefined != value;
				}
			`,
			errors: [
				{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isNotNullish(...)" } },
				{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isNotNullish(...)" } },
			],
			output: null,
		},
		{
			name: "reports literal property checks",
			code: /* ts */ `
				const value = {};
				"lorem" in value;
			`,
			errors: [{ messageId: "preferHasProperty" }],
			output: null,
		},
		{
			name: "suggests isString for a bound value",
			code: /* ts */ `
				function check(value: unknown) {
					return typeof value === "string";
				}
			`,
			errors: [{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isString(...)" } }],
			output: null,
		},
		{
			name: "suggests isNumber",
			code: /* ts */ `
				function check(value: unknown) {
					return typeof value === "number";
				}
			`,
			errors: [{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isNumber(...)" } }],
			output: null,
		},
		{
			name: "suggests isBoolean",
			code: /* ts */ `
				function check(value: unknown) {
					return typeof value === "boolean";
				}
			`,
			errors: [{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isBoolean(...)" } }],
			output: null,
		},
		{
			name: "suggests isBigInt",
			code: /* ts */ `
				function check(value: unknown) {
					return typeof value === "bigint";
				}
			`,
			errors: [{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isBigInt(...)" } }],
			output: null,
		},
		{
			name: "suggests isSymbol",
			code: /* ts */ `
				function check(value: unknown) {
					return typeof value === "symbol";
				}
			`,
			errors: [{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isSymbol(...)" } }],
			output: null,
		},
		{
			name: "suggests isFunction",
			code: /* ts */ `
				function check(value: unknown) {
					return typeof value === "function";
				}
			`,
			errors: [{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isFunction(...)" } }],
			output: null,
		},
		{
			name: "suggests isUndefined for a bound value",
			code: /* ts */ `
				function check(value: unknown) {
					return typeof value === "undefined";
				}
			`,
			errors: [{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isUndefined(...)" } }],
			output: null,
		},
		{
			name: "suggests a negated guard for strict inequality",
			code: /* ts */ `
				function check(value: unknown) {
					return typeof value !== "string";
				}
			`,
			errors: [{ messageId: "preferEffectPredicate", data: { replacement: "!Predicate.isString(...)" } }],
			output: null,
		},
		{
			name: "handles loose equality",
			code: /* ts */ `
				function check(value: unknown) {
					return typeof value == "string";
				}
			`,
			errors: [{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isString(...)" } }],
			output: null,
		},
		{
			name: "handles loose inequality",
			code: /* ts */ `
				function check(value: unknown) {
					return typeof value != "number";
				}
			`,
			errors: [{ messageId: "preferEffectPredicate", data: { replacement: "!Predicate.isNumber(...)" } }],
			output: null,
		},
		{
			name: "handles reversed comparisons",
			code: /* ts */ `
				function check(value: unknown) {
					return "number" === typeof value;
				}
			`,
			errors: [{ messageId: "preferEffectPredicate", data: { replacement: "Predicate.isNumber(...)" } }],
			output: null,
		},
		{
			name: "reports property checks with dynamic keys",
			code: /* ts */ `
				function contains(value: object, key: PropertyKey) {
					return key in value;
				}
			`,
			errors: [{ messageId: "preferHasProperty" }],
			output: null,
		},
		{
			name: "reports property checks with symbol keys",
			code: /* ts */ `
				const key = Symbol("key");
				const value = {};
				key in value;
			`,
			errors: [{ messageId: "preferHasProperty" }],
			output: null,
		},
	],
});
