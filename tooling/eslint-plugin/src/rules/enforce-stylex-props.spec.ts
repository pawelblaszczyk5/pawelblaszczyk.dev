import { RuleTester } from "@typescript-eslint/rule-tester";

import { rule } from "#src/rules/enforce-stylex-props.js";

const ruleTester = new RuleTester();

ruleTester.run("enforce-stylex-props", rule, {
	valid: [
		{
			name: "allows independent StyleX spreads on separate elements",
			filename: "component.tsx",
			code: /* tsx */ `
				const first = <div {...stylex.props(styles.first)} />;
				const second = <div {...stylex.props(styles.second)} />;
			`,
		},
		{
			name: "allows the StyleX spread as the last prop",
			filename: "component.tsx",
			code: /* tsx */ ` const element = <div id="example" {...stylex.props(styles.root)} />; `,
		},
		{
			name: "allows the StyleX spread as the only prop",
			filename: "component.tsx",
			code: /* tsx */ ` const element = <div {...stylex.props(styles.root)} />; `,
		},
		{
			name: "allows elements without a StyleX spread",
			filename: "component.tsx",
			code: /* tsx */ ` const element = <div id="example" />; `,
		},
		{
			name: "allows unrelated prop spreads",
			filename: "component.tsx",
			code: /* tsx */ ` const element = <div {...other.props(styles.root)} id="example" />; `,
		},
	],
	invalid: [
		{
			name: "moves the StyleX spread after ordinary props",
			code: /* tsx */ ` const element = <div {...stylex.props(styles.root)} id="example" />; `,
			errors: [{ messageId: "mustBeLast" }],
			filename: "component.tsx",
			output: /* tsx */ ` const element = <div id="example" {...stylex.props(styles.root)} />; `,
		},
		{
			name: "preserves the relative order of ordinary props and spreads",
			filename: "component.tsx",
			code: /* tsx */ `
				const element = <div id="example" {...stylex.props(styles.root)} disabled {...rest} title="Title" />;
			`,
			errors: [{ messageId: "mustBeLast" }],
			output: /* tsx */ `
				const element = <div id="example" disabled {...rest} title="Title" {...stylex.props(styles.root)} />;
			`,
		},
		{
			name: "preserves comments between attributes",
			filename: "component.tsx",
			code: /* tsx */ ` const element = <div {...stylex.props(styles.root)} /* Keep the id. */ id="example" />; `,
			errors: [{ messageId: "mustBeLast" }],
			output: /* tsx */ ` const element = <div /* Keep the id. */ id="example" {...stylex.props(styles.root)} />; `,
		},
		{
			name: "moves a leading comment with its StyleX spread",
			filename: "component.tsx",
			code: /* tsx */ ` const element = <div /* Root styles. */ {...stylex.props(styles.root)} id="example" />; `,
			errors: [{ messageId: "mustBeLast" }],
			output: /* tsx */ ` const element = <div id="example" /* Root styles. */ {...stylex.props(styles.root)} />; `,
		},
		{
			name: "merges adjacent StyleX spreads",
			filename: "component.tsx",
			code: /* tsx */ ` const element = <div {...stylex.props(styles.first)} {...stylex.props(styles.second)} />; `,
			errors: [{ messageId: "multipleSpreads" }],
			output: /* tsx */ ` const element = <div {...stylex.props(styles.first, styles.second)} />; `,
		},
		{
			name: "merges spreads and moves the result after ordinary props",
			filename: "component.tsx",
			code: /* tsx */ `
				const element = <div {...stylex.props(styles.first)} {...stylex.props(styles.second)} id="example" />;
			`,
			errors: [{ messageId: "multipleSpreads" }],
			output: `
				const element = <div id="example" {...stylex.props(styles.first, styles.second)} />;
			`,
		},
		{
			name: "reports every additional spread and merges all calls in one fix",
			filename: "component.tsx",
			code: /* tsx */ `
				const element = (
					<div {...stylex.props(styles.first)} {...stylex.props(styles.second)} {...stylex.props(styles.third)} />
				);
			`,
			errors: [{ messageId: "multipleSpreads" }, { messageId: "multipleSpreads" }],
			output: `
				const element = (
					<div {...stylex.props(styles.first, styles.second, styles.third)} />
				);
			`,
		},
		{
			name: "merges interleaved calls while retaining the order of other props and spreads",
			filename: "component.tsx",
			code: /* tsx */ `
				const element = <div {...stylex.props(a)} id="example" {...rest} {...stylex.props(b)} disabled />;
			`,
			errors: [{ messageId: "multipleSpreads" }],
			output: `
				const element = <div id="example" {...rest} disabled {...stylex.props(a, b)} />;
			`,
		},
		{
			name: "preserves multiple, conditional, and spread arguments in their original order",
			filename: "component.tsx",
			code: /* tsx */ ` const element = <div {...stylex.props(a, enabled && b)} {...stylex.props(...variants, c)} />; `,
			errors: [{ messageId: "multipleSpreads" }],
			output: /* tsx */ ` const element = <div {...stylex.props(a, enabled && b, ...variants, c)} />; `,
		},
		{
			name: "preserves parentheses around sequence expression arguments",
			filename: "component.tsx",
			code: /* tsx */ ` const element = <div {...stylex.props((track(), a))} {...stylex.props(b)} />; `,
			errors: [{ messageId: "multipleSpreads" }],
			output: /* tsx */ ` const element = <div {...stylex.props((track(), a), b)} />; `,
		},
		{
			name: "handles empty calls without introducing missing arguments",
			filename: "component.tsx",
			code: /* tsx */ ` const element = <div {...stylex.props()} {...stylex.props(a)} {...stylex.props()} />; `,
			errors: [{ messageId: "multipleSpreads" }, { messageId: "multipleSpreads" }],
			output: /* tsx */ ` const element = <div {...stylex.props(a)} />; `,
		},
		{
			name: "keeps comments inside empty calls",
			filename: "component.tsx",
			code: /* tsx */ ` const element = <div {...stylex.props(/* Empty. */)} {...stylex.props(/* Also empty. */)} />; `,
			errors: [{ messageId: "multipleSpreads" }],
			output: " const element = <div {...stylex.props(/* Empty. */ /* Also empty. */)} />; ",
		},
		{
			name: "preserves argument comments",
			filename: "component.tsx",
			code: /* tsx */ ` const element = <div {...stylex.props(/* First. */ a)} {...stylex.props(/* Second. */ b)} />; `,
			errors: [{ messageId: "multipleSpreads" }],
			output: /* tsx */ ` const element = <div {...stylex.props(/* First. */ a, /* Second. */ b)} />; `,
		},
		{
			name: "preserves comments attached to spreads and ordinary props",
			filename: "component.tsx",
			code: /* tsx */ `
				const element = <div /* A. */ {...stylex.props(a)} /* Id. */ id="x" /* B. */ {...stylex.props(b)} />;
			`,
			errors: [{ messageId: "multipleSpreads" }],
			output: `
				const element = <div /* Id. */ id="x" /* A. */ /* B. */ {...stylex.props(a, b)} />;
			`,
		},
		{
			name: "preserves block and line comments outside the merged call arguments",
			filename: "component.tsx",
			code: `const element = <div {...stylex.props(a)} {.../* Before. */ stylex.props(b) // After.
} />;`,
			errors: [{ messageId: "multipleSpreads" }],
			output: `const element = <div /* Before. */ // After.
{...stylex.props(a, b)} />;`,
		},
		{
			name: "handles trailing commas and line comments without swallowing arguments",
			filename: "component.tsx",
			code: `const element = <div {...stylex.props(a, // First.
)} {...stylex.props(b, // Second.
)} />;`,
			errors: [{ messageId: "multipleSpreads" }],
			output: `const element = <div {...stylex.props(a, // First.
 b // Second.
)} />;`,
		},
		{
			name: "handles nested elements with multiple spreads",
			filename: "component.tsx",
			code: /* tsx */ `
				const element = (
					<div {...stylex.props(a)} {...stylex.props(b)}>
						<span {...stylex.props(c)} {...stylex.props(d)} />
					</div>
				);
			`,
			errors: [{ messageId: "multipleSpreads" }, { messageId: "multipleSpreads" }],
			output: /* tsx */ `
				const element = (
					<div {...stylex.props(a, b)}>
						<span {...stylex.props(c, d)} />
					</div>
				);
			`,
		},
	],
});
