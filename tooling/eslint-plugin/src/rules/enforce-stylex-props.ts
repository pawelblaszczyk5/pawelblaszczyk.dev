import { AST_NODE_TYPES, type TSESLint, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "#src/utils.js";

export const rule = createRule({
	create: (context) => ({
		JSXOpeningElement: (node) => {
			if (node.attributes.length === 0) {
				return;
			}

			const stylexPropAttributes = node.attributes.filter(
				(attr): attr is TSESTree.JSXSpreadAttribute & { argument: TSESTree.CallExpression } =>
					attr.type === AST_NODE_TYPES.JSXSpreadAttribute
					&& attr.argument.type === AST_NODE_TYPES.CallExpression
					&& attr.argument.callee.type === AST_NODE_TYPES.MemberExpression
					&& attr.argument.callee.object.type === AST_NODE_TYPES.Identifier
					&& attr.argument.callee.object.name === "stylex"
					&& attr.argument.callee.property.type === AST_NODE_TYPES.Identifier
					&& attr.argument.callee.property.name === "props",
			);

			if (stylexPropAttributes.length > 1) {
				const mergeSpreads: TSESLint.ReportFixFunction = (fixer) => {
					const sourceCode = context.sourceCode;
					const lastArgumentsIndex = stylexPropAttributes.findLastIndex(
						(attribute) => attribute.argument.arguments.length > 0,
					);

					const spreads = stylexPropAttributes.map((attribute, index) => {
						const call = attribute.argument;
						const openingToken = sourceCode.getTokenAfter(call.typeArguments ?? call.callee, {
							filter: (token) => token.value === "(",
						})!;
						const closingToken = sourceCode.getLastToken(call)!;
						const lastToken = sourceCode.getTokenBefore(closingToken)!;
						const previousToken = sourceCode.getTokenBefore(attribute)!;
						const range: [number, number] = [previousToken.range[1], attribute.range[1]];

						const argumentsEnd = lastToken.value === "," ? lastToken.range[0] : lastToken.range[1];
						const separator = call.arguments.length > 0 && index < lastArgumentsIndex ? "," : "";
						const argumentsText =
							sourceCode.text.slice(openingToken.range[1], argumentsEnd)
							+ separator
							+ sourceCode.text.slice(lastToken.range[1], closingToken.range[0]);

						const leadingText = sourceCode.text.slice(range[0], attribute.range[0]);
						const outsideComments = sourceCode
							.getCommentsInside(attribute)
							.filter(
								(comment) => comment.range[1] <= openingToken.range[1] || comment.range[0] >= closingToken.range[0],
							);

						return { attribute, range, openingToken, closingToken, argumentsText, leadingText, outsideComments };
					});

					const firstSpread = spreads[0]!;
					const lastSpread = spreads.at(-1)!;

					const leadingText = spreads
						.map((spread, index) => (index === 0 ? spread.leadingText : spread.leadingText.trimStart()))
						.join("");

					const outsideComments = spreads
						.slice(1)
						.flatMap((spread) => spread.outsideComments)
						.map((comment) => sourceCode.getText(comment) + (comment.type === "Line" ? "\n" : " "))
						.join("");

					const spreadText =
						leadingText
						+ outsideComments
						+ sourceCode.text.slice(firstSpread.attribute.range[0], firstSpread.openingToken.range[1])
						+ spreads
							.map((spread) => spread.argumentsText)
							.filter((text) => text.trim())
							.join(" ")
						+ sourceCode.text.slice(firstSpread.closingToken.range[0], firstSpread.attribute.range[1]);

					const lastAttribute = node.attributes.at(-1)!;

					if (lastSpread.attribute === lastAttribute) {
						return [
							...spreads.slice(0, -1).map((spread) => fixer.removeRange(spread.range)),
							fixer.replaceTextRange(lastSpread.range, spreadText),
						];
					}

					return [
						...spreads.map((spread) => fixer.removeRange(spread.range)),
						fixer.insertTextAfter(lastAttribute, spreadText),
					];
				};

				for (const [index, attribute] of stylexPropAttributes.slice(1).entries()) {
					context.report({ messageId: "multipleSpreads", node: attribute, fix: index === 0 ? mergeSpreads : null });
				}

				return;
			}

			const stylexPropAttribute = stylexPropAttributes[0];
			const lastAttribute = node.attributes.at(-1);

			if (!stylexPropAttribute || !lastAttribute) {
				return;
			}

			if (stylexPropAttribute === lastAttribute) {
				return;
			}

			context.report({
				node: stylexPropAttribute,
				messageId: "mustBeLast",
				fix(fixer) {
					const previousToken = context.sourceCode.getTokenBefore(stylexPropAttribute)!;
					const range: [number, number] = [previousToken.range[1], stylexPropAttribute.range[1]];
					const spreadText = context.sourceCode.text.slice(...range);

					return [fixer.removeRange(range), fixer.insertTextAfter(lastAttribute, spreadText)];
				},
			});
		},
	}),
	meta: {
		defaultOptions: [],
		docs: {
			description: "Allows at most one `stylex.props()` spread per JSX element and requires it to be the last prop.",
			recommended: true,
			requiresTypeChecking: false,
		},
		fixable: "code",
		messages: {
			multipleSpreads:
				"Merge these `stylex.props()` spreads into one call, e.g. `{...stylex.props(styles.base, isActive && styles.active)}`. Each call returns its own `className` and `style`, so a later spread replaces the earlier one completely instead of merging, and styles are lost silently. A single call lets StyleX resolve conflicts in argument order.",
			mustBeLast:
				"Move the `stylex.props()` spread to the end of this element's props. JSX props are applied in order, so a `className` or `style` prop after the spread silently overrides the StyleX styles. Pass extra styles into `stylex.props()` instead of separate `className`/`style` props.",
		},
		schema: [],
		type: "problem",
	},
	name: "enforce-stylex-props",
});
