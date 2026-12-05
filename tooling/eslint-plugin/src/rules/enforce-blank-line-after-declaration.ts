import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "#src/utils.js";

const getStatementList = (statement: TSESTree.Node) => {
	const parent = statement.parent;

	if (!parent) {
		return null;
	}

	switch (parent.type) {
		case AST_NODE_TYPES.Program:
		case AST_NODE_TYPES.BlockStatement:
		case AST_NODE_TYPES.StaticBlock:
		case AST_NODE_TYPES.TSModuleBlock: {
			return parent.body;
		}
		case AST_NODE_TYPES.SwitchCase: {
			return parent.consequent;
		}
		default: {
			return null;
		}
	}
};

const isVariableDeclarationStatement = (node: TSESTree.Node) =>
	node.type === AST_NODE_TYPES.VariableDeclaration
	|| (node.type === AST_NODE_TYPES.ExportNamedDeclaration
		&& node.declaration?.type === AST_NODE_TYPES.VariableDeclaration);

const BLANK_LINE_PATTERN = /\n\s*\n/;
const LINE_BREAK_PATTERN = /\r?\n/;

export const rule = createRule({
	create: (context) => ({
		VariableDeclaration: (node) => {
			const parent = node.parent;

			const statement = parent.type === AST_NODE_TYPES.ExportNamedDeclaration ? parent : node;

			const statements = getStatementList(statement);

			if (!statements) {
				return;
			}

			const index = statements.indexOf(statement);
			const next = statements[index + 1];

			if (!next || isVariableDeclarationStatement(next)) {
				return;
			}

			const { sourceCode } = context;
			const between = sourceCode.text.slice(statement.range[1], next.range[0]);

			if (BLANK_LINE_PATTERN.test(between)) {
				return;
			}

			context.report({
				fix(fixer) {
					const lineBreakMatch = LINE_BREAK_PATTERN.exec(between);

					if (!lineBreakMatch) {
						return fixer.insertTextAfter(statement, "\n\n");
					}

					const insertOffset = statement.range[1] + lineBreakMatch.index + lineBreakMatch[0].length;

					return fixer.insertTextBeforeRange([insertOffset, insertOffset], lineBreakMatch[0]);
				},
				messageId: "missingBlankLine",
				node: next,
			});
		},
	}),
	meta: {
		defaultOptions: [],
		docs: {
			description:
				"Requires a blank line after a `const`/`let`/`var` declaration when the next statement isn't another variable declaration.",
			recommended: true,
			requiresTypeChecking: false,
		},
		fixable: "whitespace",
		messages: {
			missingBlankLine:
				"Add a blank line between this statement and the variable declaration above it. This is a house style rule: declarations are kept as their own visual paragraph, separate from the logic that uses them.",
		},
		schema: [],
		type: "layout",
	},
	name: "enforce-blank-line-after-declaration",
});
