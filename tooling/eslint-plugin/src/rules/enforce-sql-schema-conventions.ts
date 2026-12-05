import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { Array, Option, String } from "effect";

import { createRule } from "#src/utils.js";

const getSchema = (options: TSESTree.ObjectExpression, key: "Request" | "Result") =>
	Array.findFirst(options.properties, (property) =>
		(
			property.type === AST_NODE_TYPES.Property
			&& !property.computed
			&& property.key.type === AST_NODE_TYPES.Identifier
			&& property.key.name === key
		) ?
			Option.some(property.value)
		:	Option.none(),
	);

export const rule = createRule({
	create: (context) => {
		const checkSchemaName = (schema: Option.Option<TSESTree.Node>, key: string, expected: string) => {
			if (Option.isNone(schema)) {
				return;
			}

			if (schema.value.type !== AST_NODE_TYPES.Identifier || schema.value.name !== expected) {
				context.report({ data: { expected, key }, messageId: "schemaName", node: schema.value });
			}
		};

		const checkCall = (reference: TSESTree.Node, queryName: string, requestName: string) => {
			if (reference.parent?.type !== AST_NODE_TYPES.CallExpression || reference.parent.callee !== reference) {
				context.report({ data: { query: queryName }, messageId: "notCalledDirectly", node: reference });

				return;
			}

			const request = reference.parent.arguments[0];

			if (!request) {
				return;
			}

			const isRequestMake =
				request.type === AST_NODE_TYPES.CallExpression
				&& request.callee.type === AST_NODE_TYPES.MemberExpression
				&& !request.callee.computed
				&& request.callee.object.type === AST_NODE_TYPES.Identifier
				&& request.callee.object.name === requestName
				&& request.callee.property.name === "make";

			if (!isRequestMake) {
				context.report({
					data: { query: queryName, request: requestName },
					messageId: "requestNotMade",
					node: request,
				});
			}
		};

		return {
			CallExpression: (node) => {
				const isSqlSchemaCall =
					node.callee.type === AST_NODE_TYPES.MemberExpression
					&& node.callee.object.type === AST_NODE_TYPES.Identifier
					&& node.callee.object.name === "SqlSchema";

				if (!isSqlSchemaCall) {
					return;
				}

				if (
					node.parent.type !== AST_NODE_TYPES.VariableDeclarator
					|| node.parent.id.type !== AST_NODE_TYPES.Identifier
				) {
					context.report({ messageId: "notAssigned", node });

					return;
				}

				const queryName = node.parent.id.name;
				const options = node.arguments[0];

				if (options?.type !== AST_NODE_TYPES.ObjectExpression) {
					return;
				}

				const request = getSchema(options, "Request");

				checkSchemaName(request, "Request", `${String.capitalize(queryName)}Request`);
				checkSchemaName(getSchema(options, "Result"), "Result", `${String.capitalize(queryName)}Result`);

				if (Option.isNone(request) || request.value.type !== AST_NODE_TYPES.Identifier) {
					return;
				}

				const requestName = request.value.name;

				context.sourceCode.getDeclaredVariables(node.parent).forEach((variable) => {
					variable.references.forEach((reference) => {
						if (!reference.init) {
							checkCall(reference.identifier, queryName, requestName);
						}
					});
				});
			},
		};
	},
	meta: {
		defaultOptions: [],
		docs: {
			description:
				"Enforces that SqlSchema queries are assigned to a const, name their schemas after it, and are called with `Request.make(...)`.",
			recommended: true,
			requiresTypeChecking: false,
		},
		messages: {
			notAssigned:
				"Assign this SqlSchema query directly to a const, e.g. `const findUser = SqlSchema.findOne({ ... })`. This rule checks schema names and calls against that const, so it can't check queries built in a factory or inline. If a query varies with a parameter, add that parameter to its `Request` schema and branch on `request.<field>` inside `execute`.",
			notCalledDirectly:
				"Call `{{query}}` directly, e.g. `{{query}}(Request.make({ ... }))`, instead of passing it around. This rule can only check the request at direct calls, so passing the query to another function hides whether it's called with the right request.",
			requestNotMade:
				"Call `{{query}}` with `{{request}}.make({ ... })`, not a plain value or another schema's `make`. `make` applies the schema's constructor defaults and runs its checks when the request is built, and it states at the call site which request the query receives.",
			schemaName:
				"Name this `{{key}}` schema `{{expected}}`, after the query const, and pass that identifier here. Schemas named after their query show at a glance which query they belong to. Declare it next to the query, e.g. `const {{expected}} = ...;`. To reuse an existing schema, alias it: `const {{expected}} = ExistingSchema;`.",
		},
		schema: [],
		type: "suggestion",
	},
	name: "enforce-sql-schema-conventions",
});
