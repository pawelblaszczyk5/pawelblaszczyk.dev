import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { createRule, isEffectFnCallee } from "#src/utils.js";

const isFunctionNode = (node: TSESTree.Node): node is TSESTree.FunctionExpression | TSESTree.ArrowFunctionExpression =>
	node.type === AST_NODE_TYPES.FunctionExpression || node.type === AST_NODE_TYPES.ArrowFunctionExpression;

export const rule = createRule({
	create: (context) => {
		const groupNameByImplementationFunction = new Map<TSESTree.Node, string>();

		return {
			CallExpression: (node) => {
				const isHttpApiBuilderGroup =
					node.callee.type === AST_NODE_TYPES.MemberExpression
					&& node.callee.object.type === AST_NODE_TYPES.Identifier
					&& node.callee.object.name === "HttpApiBuilder"
					&& node.callee.property.type === AST_NODE_TYPES.Identifier
					&& node.callee.property.name === "group";

				if (isHttpApiBuilderGroup) {
					const groupNameArgument = node.arguments[1];
					const implementationArgument = node.arguments[2];

					const canMatchGroupName =
						groupNameArgument
						&& groupNameArgument.type === AST_NODE_TYPES.Literal
						&& typeof groupNameArgument.value === "string";

					const canMatchImplementationEffectFnCall =
						implementationArgument
						&& implementationArgument.type === AST_NODE_TYPES.CallExpression
						&& isEffectFnCallee(implementationArgument.callee);

					if (!canMatchGroupName || !canMatchImplementationEffectFnCall) {
						return;
					}

					const implementationFunction = implementationArgument.arguments[0];

					if (!implementationFunction || !isFunctionNode(implementationFunction)) {
						return;
					}

					groupNameByImplementationFunction.set(implementationFunction, groupNameArgument.value);

					return;
				}

				const isHandlersHandleAllCall =
					node.callee.type === AST_NODE_TYPES.MemberExpression
					&& node.callee.property.type === AST_NODE_TYPES.Identifier
					&& node.callee.property.name === "handleAll";

				if (!isHandlersHandleAllCall) {
					return;
				}

				let parent: TSESTree.Node | undefined = node.parent;
				let groupName: string | null = null;

				while (parent) {
					const maybeGroupName = groupNameByImplementationFunction.get(parent);

					if (maybeGroupName) {
						groupName = maybeGroupName;
						break;
					}

					parent = parent.parent;
				}

				if (!groupName) {
					return;
				}

				const handlersArgument = node.arguments[0];

				if (!handlersArgument || handlersArgument.type !== AST_NODE_TYPES.ObjectExpression) {
					return;
				}

				handlersArgument.properties.forEach((property) => {
					if (property.type !== AST_NODE_TYPES.Property || property.computed) {
						return;
					}

					const endpointName =
						property.key.type === AST_NODE_TYPES.Identifier ? property.key.name
						: property.key.type === AST_NODE_TYPES.Literal && typeof property.key.value === "string" ?
							property.key.value
						:	null;

					if (!endpointName) {
						return;
					}

					const handlerImplementation = property.value;

					if (handlerImplementation.type !== AST_NODE_TYPES.CallExpression) {
						return;
					}

					const expectedSpanName = `${groupName}.${endpointName}`;
					const callee = handlerImplementation.callee;

					if (callee.type === AST_NODE_TYPES.CallExpression) {
						if (!isEffectFnCallee(callee.callee)) {
							return;
						}

						const nameArgument = callee.arguments[0];

						const canMatchExistingNameArgument =
							nameArgument && nameArgument.type === AST_NODE_TYPES.Literal && typeof nameArgument.value === "string";

						if (!canMatchExistingNameArgument) {
							return;
						}

						if (nameArgument.value === expectedSpanName) {
							return;
						}

						context.report({
							data: { actual: nameArgument.value, expected: expectedSpanName },
							fix(fixer) {
								return fixer.replaceText(nameArgument, `"${expectedSpanName}"`);
							},
							messageId: "mismatch",
							node: nameArgument,
						});

						return;
					}

					if (!isEffectFnCallee(callee)) {
						return;
					}

					const firstArgument = handlerImplementation.arguments[0];

					if (!firstArgument || !isFunctionNode(firstArgument)) {
						return;
					}

					context.report({
						data: { expected: expectedSpanName },
						fix(fixer) {
							return fixer.insertTextAfter(callee, `("${expectedSpanName}")`);
						},
						messageId: "missing",
						node: callee,
					});
				});
			},
		};
	},
	meta: {
		defaultOptions: [],
		docs: {
			description: "Enforces that Effect API group handlers are instrumented with proper span name.",
			recommended: true,
			requiresTypeChecking: false,
		},
		fixable: "code",
		messages: {
			mismatch:
				"`Effect.fn` span name is `{{actual}}`, but this handler must use `{{expected}}`. Handler spans follow `Group.endpoint`, so traces map back to the API definition.",
			missing:
				'This API group handler has no span. Pass the span name to `Effect.fn`: `Effect.fn("{{expected}}")(function* (...) { ... })`. Without it, requests to this endpoint are missing from traces.',
		},
		schema: [],
		type: "problem",
	},
	name: "enforce-api-handler-instrumentation",
});
