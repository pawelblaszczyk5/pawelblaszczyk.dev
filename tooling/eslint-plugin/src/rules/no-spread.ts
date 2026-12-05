import { AST_NODE_TYPES } from "@typescript-eslint/utils";

import { createRule } from "#src/utils.js";

export const rule = createRule({
	create: (context) => ({
		SpreadElement: (node) => {
			const messageId =
				node.parent.type === AST_NODE_TYPES.ObjectExpression ? "noObjectSpread"
				: node.parent.type === AST_NODE_TYPES.ArrayExpression ? "noArraySpread"
				: "noArgumentSpread";

			context.report({ messageId, node });
		},
	}),
	meta: {
		defaultOptions: [],
		docs: {
			description:
				"Disallows array, object and argument spreads in favor of Effect's Struct, Array and Tuple helpers. JSX prop spreads and rest patterns are allowed.",
			recommended: true,
			requiresTypeChecking: false,
		},
		messages: {
			noArgumentSpread:
				"Don't spread arguments into a call. Pass the collection to a helper that accepts it, e.g. `Effect.all(effects)` or `Array.appendAll(a, b)`, instead of `fn(...items)`. This is a house style rule: the codebase uses Effect's collection helpers instead of spreads so the same operations read the same way everywhere.",
			noArraySpread:
				"Replace this array spread with an Effect `Array` or `Tuple` helper, e.g. `Array.append(items, item)` or `Array.appendAll(left, right)` instead of `[...items, item]`. This is a house style rule: Effect's helpers are used everywhere for consistency, and they work data-last in `pipe`.",
			noObjectSpread:
				'Replace this object spread with `Struct.assign`, e.g. `Struct.assign(base, { status: "DONE" })` instead of `{ ...base, status: "DONE" }`. This is a house style rule: Effect\'s helpers are used everywhere for consistency, and `Struct.assign` also works data-last in `pipe`.',
		},
		schema: [],
		type: "suggestion",
	},
	name: "no-spread",
});
