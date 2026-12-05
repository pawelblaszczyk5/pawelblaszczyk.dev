import { RuleTester } from "@typescript-eslint/rule-tester";
import path from "node:path";

import { rule } from "#src/rules/prefer-effect-array.js";

const ruleTester = new RuleTester({
	languageOptions: {
		parserOptions: {
			projectService: { allowDefaultProject: ["file.ts"], defaultProject: "tsconfig.source.json" },
			tsconfigRootDir: path.resolve(import.meta.dirname, "../.."),
		},
	},
});

ruleTester.run("prefer-effect-array", rule, {
	valid: [
		{
			name: "allows Effect Array helpers",
			code: /* ts */ `
				import { Array } from "effect";
				const values = Array.map([1, 2], (value) => value + 1);
			`,
		},
		{
			name: "allows custom methods with native array method names",
			code: /* ts */ `
				const collection = { map: (value: number) => value + 1 };
				collection.map(1);
			`,
		},
		{
			name: "allows iteration, destructuring, and Effect array helpers",
			code: /* ts */ `
				const values = [1, 2];
				const [first] = values;
				for (const value of values) console.log(value);
				import { Array } from "effect";
				Array.length(values);
				Array.get(values, 0);
				Array.isArray(values);
			`,
		},
		{
			name: "allows strings, typed arrays, custom collections, and shadowed constructors",
			code: /* ts */ `
				const text = "example";
				const bytes = new Uint8Array(4);
				const custom = { length: 1, 0: 12, fill() {} };
				const Array = { from() {}, isArray() {} };
				text.length;
				text[0];
				bytes.length;
				bytes[0];
				bytes.fill(0);
				custom.length;
				custom[0];
				custom.fill();
				Array.from();
				Array.isArray();
			`,
		},
	],
	invalid: [
		{
			name: "reports native map calls",
			code: /* ts */ ` const values = [1, 2].map((value) => value + 1); `,
			errors: [{ messageId: "preferEffectArray", data: { method: "map", replacement: "map" } }],
			output: null,
		},
		{
			name: "reports methods on readonly arrays",
			code: /* ts */ `
				const values: ReadonlyArray<number> = [1, 2];
				values.filter((value) => value > 1);
			`,
			errors: [{ messageId: "preferEffectArray", data: { method: "filter", replacement: "filter" } }],
			output: null,
		},
		{
			name: "reports methods on tuples",
			code: /* ts */ `
				const values: [number, number] = [1, 2];
				values.join(",");
			`,
			errors: [{ messageId: "preferEffectArray", data: { method: "join", replacement: "join" } }],
			output: null,
		},
		{
			name: "reports optional access on nullable arrays",
			code: /* ts */ `
				function find(values: Array<number> | undefined) {
					return values?.find((value) => value > 1);
				}
			`,
			errors: [{ messageId: "preferEffectArray", data: { method: "find", replacement: "findFirst" } }],
			output: null,
		},
		{
			name: "reports string literal computed access",
			code: /* ts */ `
				const values = [1, 2];
				values["map"]((value) => value + 1);
			`,
			errors: [{ messageId: "preferEffectArray", data: { method: "map", replacement: "map" } }],
			output: null,
		},
		{
			name: "reports computed access through a constant key",
			code: /* ts */ `
				const values = [1, 2];
				const method = "includes";
				values[method](1);
			`,
			errors: [{ messageId: "preferEffectArray", data: { method: "includes", replacement: "contains" } }],
			output: null,
		},
		{
			name: "reports destructured methods",
			code: /* ts */ `
				const values = [1, 2];
				const { map: transform } = values;
			`,
			errors: [{ messageId: "preferEffectArray", data: { method: "map", replacement: "map" } }],
			output: null,
		},
		{
			name: "reports method references without calls",
			code: /* ts */ `
				const values = [1, 2];
				const concatenate = values.concat;
			`,
			errors: [{ messageId: "preferEffectArray", data: { method: "concat", replacement: "appendAll" } }],
			output: null,
		},
		{
			name: "reports mutations and native methods without a single Effect equivalent",
			code: /* ts */ `
				const values = [1, 2];
				values.push(3);
				values.pop();
				values.shift();
				values.unshift(0);
				values.copyWithin(0, 1);
				values.fill(1);
				values.splice(1, 1);
				values.toSpliced(1, 1);
				values.entries();
				values.toString();
				values[Symbol.iterator]();
			`,
			errors: [
				{ messageId: "preferEffectArray" },
				{ messageId: "preferEffectArray" },
				{ messageId: "preferEffectArray" },
				{ messageId: "preferEffectArray" },
				{ messageId: "nativeArrayMethod" },
				{ messageId: "nativeArrayMethod" },
				{ messageId: "nativeArrayMethod" },
				{ messageId: "nativeArrayMethod" },
				{ messageId: "nativeArrayMethod" },
				{ messageId: "nativeArrayMethod" },
				{ messageId: "nativeArrayMethod" },
			],
			output: null,
		},
		{
			name: "reports native constructor methods through aliases and destructuring",
			code: /* ts */ `
				const Native = globalThis.Array;
				Native.isArray([]);
				Native.from([]);
				Native.of(1);
				const { fromAsync } = Native;
			`,
			errors: [
				{ messageId: "preferEffectArray" },
				{ messageId: "nativeArrayMethod" },
				{ messageId: "nativeArrayMethod" },
				{ messageId: "nativeArrayMethod" },
			],
			output: null,
		},
		{
			name: "reports array lengths and indexed reads and writes including tuples, unions and constrained generics",
			code: /* ts */ `
				function read<T extends readonly string[]>(values: T, index: number) {
					const { length } = values;
					return values[index];
				}
				const pair: readonly [number, string] = [1, ""];
				pair["length"];
				pair["1"];
				declare const maybe: string[] | number[] | undefined;
				maybe?.length;
				maybe?.[0];
				const mutable = [1, 2];
				mutable[0] = 0;
				mutable.length = 0;
			`,
			errors: [
				{ messageId: "nativeArrayLength" },
				{ messageId: "nativeArrayIndex" },
				{ messageId: "nativeArrayLength" },
				{ messageId: "nativeArrayIndex" },
				{ messageId: "nativeArrayLength" },
				{ messageId: "nativeArrayIndex" },
				{ messageId: "nativeArrayIndex" },
				{ messageId: "nativeArrayLength" },
			],
			output: null,
		},
		{
			name: "reports a computed union index only once",
			code: /* ts */ `
				declare const index: 0 | 1;
				declare const pair: [string, number];
				pair[index];
			`,
			errors: [{ messageId: "nativeArrayIndex" }],
			output: null,
		},
	],
});
