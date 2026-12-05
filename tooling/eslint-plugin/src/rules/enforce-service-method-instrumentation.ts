import { AST_NODE_TYPES, ESLintUtils, type TSESTree } from "@typescript-eslint/utils";
import { Array } from "effect";
import type ts from "typescript";

import { createRule, isEffectFnCallee } from "#src/utils.js";

const getServiceName = (receiver: TSESTree.Expression) =>
	receiver.type === AST_NODE_TYPES.Identifier ? receiver.name
	: receiver.type === AST_NODE_TYPES.MemberExpression && receiver.property.type === AST_NODE_TYPES.Identifier ?
		receiver.property.name
	:	null;

const getPropertyKey = (property: TSESTree.Property) =>
	!property.computed && property.key.type === AST_NODE_TYPES.Identifier ? property.key.name
	: property.key.type === AST_NODE_TYPES.Literal && typeof property.key.value === "string" ? property.key.value
	: null;

export const rule = createRule({
	create: (context) => {
		const services = ESLintUtils.getParserServices(context);
		const checker = services.program.getTypeChecker();

		const isService = (node: TSESTree.Node) =>
			services.getTypeAtLocation(node).getProperty("~effect/Context/Service") !== undefined;

		const returnsEffect = (type: ts.Type) =>
			Array.some(
				checker.getNonNullableType(type).getCallSignatures(),
				(signature) => checker.getReturnTypeOfSignature(signature).getProperty("~effect/Effect") !== undefined,
			);

		const checkMethod = (method: TSESTree.Node, expectedSpanName: string) => {
			if (
				method.type === AST_NODE_TYPES.CallExpression
				&& method.callee.type === AST_NODE_TYPES.CallExpression
				&& isEffectFnCallee(method.callee.callee)
			) {
				const nameArgument = method.callee.arguments[0];

				if (!nameArgument || nameArgument.type !== AST_NODE_TYPES.Literal || typeof nameArgument.value !== "string") {
					context.report({ data: { expected: expectedSpanName }, messageId: "nonLiteral", node: method.callee });

					return;
				}

				if (nameArgument.value === expectedSpanName) {
					return;
				}

				context.report({
					data: { actual: nameArgument.value, expected: expectedSpanName },
					fix: (fixer) => fixer.replaceText(nameArgument, `"${expectedSpanName}"`),
					messageId: "mismatch",
					node: nameArgument,
				});

				return;
			}

			const isUnnamedEffectFn = method.type === AST_NODE_TYPES.CallExpression && isEffectFnCallee(method.callee);

			if (isUnnamedEffectFn) {
				context.report({
					data: { expected: expectedSpanName },
					fix: (fixer) => fixer.insertTextAfter(method.callee, `("${expectedSpanName}")`),
					messageId: "missing",
					node: method.callee,
				});

				return;
			}

			context.report({ data: { expected: expectedSpanName }, messageId: "notEffectFn", node: method });
		};

		return {
			CallExpression: (node) => {
				if (
					node.callee.type !== AST_NODE_TYPES.MemberExpression
					|| node.callee.computed
					|| node.callee.property.name !== "of"
				) {
					return;
				}

				const serviceName = getServiceName(node.callee.object);
				const implementation = node.arguments[0];

				if (!serviceName || !implementation || !isService(node.callee.object)) {
					return;
				}

				if (implementation.type !== AST_NODE_TYPES.ObjectExpression) {
					const hasMethods = Array.some(services.getTypeAtLocation(implementation).getProperties(), (property) =>
						returnsEffect(checker.getTypeOfSymbol(property)),
					);

					if (hasMethods) {
						context.report({ data: { service: serviceName }, messageId: "notObjectLiteral", node: implementation });
					}

					return;
				}

				implementation.properties.forEach((property) => {
					if (property.type !== AST_NODE_TYPES.Property) {
						return;
					}

					const propertyKey = getPropertyKey(property);

					if (!propertyKey || !returnsEffect(services.getTypeAtLocation(property.value))) {
						return;
					}

					checkMethod(property.value, `${serviceName}.${propertyKey}`);
				});
			},
		};
	},
	meta: {
		defaultOptions: [],
		docs: {
			description:
				"Enforces that Effect services' methods are implemented inline with `Effect.fn` and a matching span name.",
			recommended: true,
			requiresTypeChecking: true,
		},
		fixable: "code",
		messages: {
			mismatch:
				"`Effect.fn` span name is `{{actual}}`, but this service method must use `{{expected}}`. Spans named `Owner.method` make traces searchable and map each span back to its code.",
			missing:
				'This service method has no span. Pass the span name to `Effect.fn`: `Effect.fn("{{expected}}")(function* (...) { ... })`. Without it, calls to this method are missing from traces.',
			nonLiteral:
				'Pass the span name as the string literal `"{{expected}}"`, not a variable or template. A literal name lets this rule check it and keeps it searchable in the code.',
			notEffectFn:
				'Implement this service method inline as `Effect.fn("{{expected}}")(function* (...) { ... })`. Plain functions, references to functions defined elsewhere, method syntax and `Effect.fnUntraced` create no span, so calls are missing from traces.',
			notObjectLiteral:
				'Pass `{{service}}.of(...)` an object literal instead of a reference to an implementation. This rule can only check spans on methods it can see, so a referenced implementation hides whether they\'re instrumented. Write the methods inline: `{{service}}.of({ method: Effect.fn("{{service}}.method")(function* (...) { ... }) })`.',
		},
		schema: [],
		type: "problem",
	},
	name: "enforce-service-method-instrumentation",
});
