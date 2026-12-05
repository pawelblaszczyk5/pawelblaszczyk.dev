import { AST_NODE_TYPES, ESLintUtils, type TSESTree } from "@typescript-eslint/utils";
import { Array, Option } from "effect";
import type ts from "typescript";

import { createRule } from "#src/utils.js";

const isEffectMember = (node: TSESTree.Node, names: ReadonlyArray<string>) =>
	node.type === AST_NODE_TYPES.MemberExpression
	&& !node.computed
	&& node.object.type === AST_NODE_TYPES.Identifier
	&& node.object.name === "Effect"
	&& node.property.type === AST_NODE_TYPES.Identifier
	&& Array.contains(names, node.property.name);

const getStringLiteral = (node: TSESTree.Node | null) =>
	node?.type === AST_NODE_TYPES.Literal && typeof node.value === "string" ? [node.value] : [];

const getCaughtTags = (handler: TSESTree.CallExpression) => {
	const argument = handler.arguments[0];

	if (isEffectMember(handler.callee, ["catchTags"])) {
		return argument?.type === AST_NODE_TYPES.ObjectExpression ?
				Array.flatMap(argument.properties, (property) =>
					property.type !== AST_NODE_TYPES.Property ? []
					: property.key.type === AST_NODE_TYPES.Identifier && !property.computed ? [property.key.name]
					: getStringLiteral(property.key),
				)
			:	[];
	}

	return argument?.type === AST_NODE_TYPES.ArrayExpression ?
			Array.flatMap(argument.elements, getStringLiteral)
		:	getStringLiteral(argument ?? null);
};

export const rule = createRule({
	create: (context) => {
		const services = ESLintUtils.getParserServices(context);
		const checker = services.program.getTypeChecker();

		const getErrorTags = (effect: ts.Type) => {
			const variance = effect.getProperty("~effect/Effect");
			const error = Option.fromNullishOr(variance && checker.getTypeOfSymbol(variance).getProperty("_E")).pipe(
				Option.flatMap((property) =>
					Array.head(checker.getTypeOfSymbol(property).getCallSignatures()).pipe(
						Option.map((signature) => checker.getReturnTypeOfSignature(signature)),
					),
				),
			);

			if (Option.isNone(error)) {
				return [];
			}

			const members = error.value.isUnion() ? error.value.types : [error.value];

			return Array.flatMap(members, (member) => {
				const tag = member.getProperty("_tag");
				const tagType = tag && checker.getTypeOfSymbol(tag);

				return tagType?.isStringLiteral() ? [tagType.value] : [];
			});
		};

		const getGeneratorEffect = (handler: TSESTree.CallExpression) => {
			const parent = handler.parent;

			if (parent.type !== AST_NODE_TYPES.CallExpression) {
				return Option.none();
			}

			if (
				parent.callee.type === AST_NODE_TYPES.MemberExpression
				&& !parent.callee.computed
				&& parent.callee.property.type === AST_NODE_TYPES.Identifier
				&& parent.callee.property.name === "pipe"
				&& parent.callee.object.type === AST_NODE_TYPES.CallExpression
				&& isEffectMember(parent.callee.object.callee, ["gen"])
			) {
				return Option.some(services.getTypeAtLocation(parent.callee.object));
			}

			const effectFn = parent.callee.type === AST_NODE_TYPES.CallExpression ? parent.callee.callee : parent.callee;
			const body = parent.arguments[0];

			const isGeneratorPipeable =
				isEffectMember(effectFn, ["fn", "fnUntraced"])
				&& body?.type === AST_NODE_TYPES.FunctionExpression
				&& body.generator
				&& parent.arguments.indexOf(handler) > 0;

			if (!isGeneratorPipeable) {
				return Option.none();
			}

			const firstPipeable = checker
				.getResolvedSignature(services.esTreeNodeToTSNodeMap.get(parent))
				?.getParameters()[1];

			return Option.fromNullishOr(firstPipeable && checker.getTypeOfSymbol(firstPipeable)).pipe(
				Option.flatMap((pipeable) => Array.head(pipeable.getCallSignatures())),
				Option.flatMap((pipeableSignature) => Option.fromNullishOr(pipeableSignature.getParameters()[0])),
				Option.map((input) => checker.getTypeOfSymbol(input)),
			);
		};

		return {
			CallExpression: (node) => {
				if (!isEffectMember(node.callee, ["catchTag", "catchTags"])) {
					return;
				}

				const effect = getGeneratorEffect(node);

				if (Option.isNone(effect)) {
					return;
				}

				const producedTags = getErrorTags(effect.value);
				const tags = Array.filter(getCaughtTags(node), (tag) => Array.contains(producedTags, tag));

				if (Array.isArrayNonEmpty(tags)) {
					context.report({ data: { tags: Array.join(tags, "`, `") }, messageId: "catchAtSource", node });
				}
			},
		};
	},
	meta: {
		defaultOptions: [],
		docs: {
			description: "Enforces catching tagged errors where they're produced instead of around a whole generator.",
			recommended: true,
			requiresTypeChecking: true,
		},
		messages: {
			catchAtSource:
				'`{{tags}}` is produced by an expression inside this generator, but caught around the whole generator. A block-level catch hides which call fails and also catches the same tag from calls added later. Move the catch onto the expression that produces the error, e.g. `yield* client.get(url).pipe(Effect.catchTag("HttpClientError", ...))`. If the rest of the block must not run after the error, catch it at the source and return early, e.g. by returning an `Option` from the handler. Errors added by a later pipe step, such as `SqlError` from `sql.withTransaction`, can still be caught after that step.',
		},
		schema: [],
		type: "suggestion",
	},
	name: "enforce-catch-at-error-source",
});
