import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { Array } from "effect";

import { createRule } from "#src/utils.js";

const isMessageKey = (key: TSESTree.Node) =>
	(key.type === AST_NODE_TYPES.Identifier && key.name === "message")
	|| (key.type === AST_NODE_TYPES.Literal && key.value === "message");

const isTaggedErrorSuperClass = (
	superClass: TSESTree.LeftHandSideExpression | null,
): superClass is TSESTree.CallExpression =>
	superClass?.type === AST_NODE_TYPES.CallExpression
	&& superClass.callee.type === AST_NODE_TYPES.CallExpression
	&& superClass.callee.callee.type === AST_NODE_TYPES.MemberExpression
	&& !superClass.callee.callee.computed
	&& superClass.callee.callee.object.type === AST_NODE_TYPES.Identifier
	&& superClass.callee.callee.object.name === "Schema"
	&& superClass.callee.callee.property.type === AST_NODE_TYPES.Identifier
	&& superClass.callee.callee.property.name === "TaggedError";

export const rule = createRule({
	create: (context) => {
		const checkClass = (node: TSESTree.ClassDeclaration | TSESTree.ClassExpression) => {
			if (!isTaggedErrorSuperClass(node.superClass)) {
				return;
			}

			const fields = node.superClass.arguments[1];

			const hasMessageMember = Array.some(
				node.body.body,
				(member) =>
					(member.type === AST_NODE_TYPES.MethodDefinition || member.type === AST_NODE_TYPES.PropertyDefinition)
					&& !member.static
					&& !member.computed
					&& isMessageKey(member.key),
			);

			const hasMessageField =
				fields?.type === AST_NODE_TYPES.ObjectExpression
				&& Array.some(
					fields.properties,
					(property) => property.type === AST_NODE_TYPES.Property && !property.computed && isMessageKey(property.key),
				);

			if (hasMessageMember || hasMessageField) {
				return;
			}

			context.report({
				data: { name: node.id?.name ?? "TaggedError" },
				messageId: "missingMessage",
				node: node.id ?? node,
			});
		};

		return { ClassDeclaration: checkClass, ClassExpression: checkClass };
	},
	meta: {
		defaultOptions: [],
		docs: {
			description: "Enforces that Schema.TaggedError classes describe themselves with a `message`.",
			recommended: true,
			requiresTypeChecking: false,
		},
		messages: {
			missingMessage:
				'Give `{{name}}` a message: add `override get message() { return "..."; }` to the class, or declare a `message` field. Without one, `message` is an empty string, so logs and printed causes show only the tag. Describe what failed in one sentence, and include fields that explain it, such as a `reason` or `code`. Leave out personal data.',
		},
		schema: [],
		type: "suggestion",
	},
	name: "enforce-tagged-error-message",
});
