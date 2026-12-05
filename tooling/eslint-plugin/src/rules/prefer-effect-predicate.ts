import { AST_NODE_TYPES, ASTUtils, type TSESTree } from "@typescript-eslint/utils";
import { Array, Predicate } from "effect";

import { createRule } from "#src/utils.js";

const replacements = new Map([
	["bigint", "isBigInt"],
	["boolean", "isBoolean"],
	["function", "isFunction"],
	["number", "isNumber"],
	["string", "isString"],
	["symbol", "isSymbol"],
	["undefined", "isUndefined"],
]);

const comparisonOperators = new Set(["==", "===", "!=", "!=="]);

export const rule = createRule({
	create: (context) => {
		const getNullishType = (node: TSESTree.Node): "Null" | "Undefined" | undefined => {
			if (node.type === AST_NODE_TYPES.Literal && Predicate.isNull(node.value)) {
				return "Null";
			}

			if (node.type !== AST_NODE_TYPES.Identifier || node.name !== "undefined") {
				return undefined;
			}

			const variable = ASTUtils.findVariable(context.sourceCode.getScope(node), node);

			return !variable || Array.isArrayEmpty(variable.defs) ? "Undefined" : undefined;
		};

		return {
			BinaryExpression: (node) => {
				if (node.operator === "in" && node.left.type !== AST_NODE_TYPES.PrivateIdentifier) {
					context.report({ messageId: "preferHasProperty", node });

					return;
				}

				if (!comparisonOperators.has(node.operator)) {
					return;
				}

				const nullishType = getNullishType(node.left) ?? getNullishType(node.right);

				if (nullishType) {
					const guardType = node.operator === "==" || node.operator === "!=" ? "Nullish" : nullishType;
					const negation = node.operator === "!=" || node.operator === "!==" ? "Not" : "";

					context.report({
						data: { replacement: `Predicate.is${negation}${guardType}(...)` },
						messageId: "preferEffectPredicate",
						node,
					});

					return;
				}

				const typeofExpression =
					node.left.type === AST_NODE_TYPES.UnaryExpression && node.left.operator === "typeof" ? node.left
					: node.right.type === AST_NODE_TYPES.UnaryExpression && node.right.operator === "typeof" ? node.right
					: undefined;

				if (!typeofExpression) {
					return;
				}

				const compared = typeofExpression === node.left ? node.right : node.left;

				if (compared.type !== AST_NODE_TYPES.Literal || !Predicate.isString(compared.value)) {
					return;
				}

				const predicate = replacements.get(compared.value);

				if (!predicate) {
					return;
				}

				let argument = typeofExpression.argument;

				while (
					argument.type === AST_NODE_TYPES.TSAsExpression
					|| argument.type === AST_NODE_TYPES.TSTypeAssertion
					|| argument.type === AST_NODE_TYPES.TSNonNullExpression
					|| argument.type === AST_NODE_TYPES.TSSatisfiesExpression
					|| argument.type === AST_NODE_TYPES.TSInstantiationExpression
				) {
					argument = argument.expression;
				}

				if (argument.type === AST_NODE_TYPES.Identifier) {
					const variable = ASTUtils.findVariable(context.sourceCode.getScope(argument), argument);
					const hasRuntimeBinding =
						variable
						&& Array.some(
							variable.defs,
							(definition) =>
								definition.node.type !== AST_NODE_TYPES.TSDeclareFunction
								&& !Array.some(
									[definition.node, ...context.sourceCode.getAncestors(definition.node)],
									(declaration) => Predicate.hasProperty(declaration, "declare") && declaration.declare === true,
								),
						);

					if (!hasRuntimeBinding) {
						return;
					}
				}

				const negation = node.operator === "!=" || node.operator === "!==" ? "!" : "";

				context.report({
					data: { replacement: `${negation}Predicate.${predicate}(...)` },
					messageId: "preferEffectPredicate",
					node,
				});
			},
		};
	},
	meta: {
		defaultOptions: [],
		docs: {
			description: "Prefer Effect's Predicate guards over typeof/nullish comparisons and property checks.",
			recommended: true,
			requiresTypeChecking: false,
		},
		messages: {
			preferEffectPredicate:
				'Replace this comparison with `{{replacement}}` from "effect". `Predicate` guards narrow the type like the comparison does, and can also be passed directly to `Array.filter` or `Option.filter` and combined with `Predicate.and`/`Predicate.or`.',
			preferHasProperty:
				'Replace the `in` operator with `Predicate.hasProperty(object, "key")` from "effect". It narrows the type to include the property, and it also works on values that aren\'t objects, where `in` throws.',
		},
		schema: [],
		type: "problem",
	},
	name: "prefer-effect-predicate",
});
