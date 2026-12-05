import { AST_NODE_TYPES } from "@typescript-eslint/utils";
import { Array } from "effect";

import { createRule } from "#src/utils.js";

const MODULES = ["Effect", "Layer", "Stream"];
const HANDLERS = new Map<string, "noCatchAll" | "noOrDie">([
	["catch", "noCatchAll"],
	["mapError", "noCatchAll"],
	["orDie", "noOrDie"],
]);

export const rule = createRule({
	create: (context) => ({
		MemberExpression: (node) => {
			if (
				node.computed
				|| node.object.type !== AST_NODE_TYPES.Identifier
				|| !Array.contains(MODULES, node.object.name)
				|| node.property.type !== AST_NODE_TYPES.Identifier
			) {
				return;
			}

			const messageId = HANDLERS.get(node.property.name);

			if (!messageId) {
				return;
			}

			context.report({
				data: { handler: `${node.object.name}.${node.property.name}`, module: node.object.name },
				messageId,
				node,
			});
		},
	}),
	meta: {
		defaultOptions: [],
		docs: {
			description:
				"Disallows Effect, Stream and Layer handlers that catch, map or die on every error, in favor of handling errors by tag.",
			recommended: true,
			requiresTypeChecking: false,
		},
		messages: {
			noCatchAll:
				'`{{handler}}` handles every error, including error types added to the wrapped code later, without the compiler pointing them out. Handle errors by tag with `{{module}}.catchTag`, listing each one, e.g. `{{module}}.catchTag(["HttpClientError", "SchemaError"], ...)`, so the handled errors are named in the code.',
			noOrDie:
				'`{{handler}}` turns every error into a defect, including error types added to the wrapped code later, so a new recoverable error crashes instead of reaching the compiler. Die only on the errors you mean, by tag and where they\'re produced, e.g. `effect.pipe(Effect.catchTag(["SqlError", "SchemaError"], Effect.die))`.',
		},
		schema: [],
		type: "suggestion",
	},
	name: "no-catch-all",
});
