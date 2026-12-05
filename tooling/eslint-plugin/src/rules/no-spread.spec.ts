import { RuleTester } from "@typescript-eslint/rule-tester";

import { rule } from "#src/rules/no-spread.js";

const ruleTester = new RuleTester();

ruleTester.run("no-spread", rule, {
	valid: [
		{
			name: "allows JSX prop spreads",
			filename: "component.tsx",
			code: /* tsx */ ` const element = <div {...props} />; `,
		},
		{ name: "allows rest parameters", code: /* ts */ ` const collect = (...values: Array<number>) => values; ` },
		{
			name: "allows rest in destructuring",
			code: /* ts */ `
				const { first, ...others } = { first: 1, second: 2 };
				const [head, ...tail] = [1, 2, 3];
			`,
		},
		{ name: "allows spreads in tuple types", code: /* ts */ ` type Values = [...Array<string>, number]; ` },
	],
	invalid: [
		{
			name: "reports object spreads",
			code: /* ts */ ` const value = { ...base, extra: 1 }; `,
			errors: [{ messageId: "noObjectSpread" }],
		},
		{
			name: "reports object spreads inside JSX expressions",
			filename: "component.tsx",
			code: /* tsx */ ` const element = <div style={{ ...base, color: "red" }} />; `,
			errors: [{ messageId: "noObjectSpread" }],
		},
		{
			name: "reports array spreads",
			code: /* ts */ ` const values = [...first, ...second]; `,
			errors: [{ messageId: "noArraySpread" }, { messageId: "noArraySpread" }],
		},
		{
			name: "reports call argument spreads",
			code: /* ts */ ` const minimum = Math.min(...values); `,
			errors: [{ messageId: "noArgumentSpread" }],
		},
		{
			name: "reports constructor argument spreads",
			code: /* ts */ ` const date = new Date(...parts); `,
			errors: [{ messageId: "noArgumentSpread" }],
		},
	],
});
