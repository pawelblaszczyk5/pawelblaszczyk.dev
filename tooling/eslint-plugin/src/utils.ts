import { AST_NODE_TYPES, ESLintUtils, type TSESTree } from "@typescript-eslint/utils";

export interface InternalEslintPluginRuleDocs {
	description: string;
	recommended: boolean;
	requiresTypeChecking: boolean;
}

export const createRule = ESLintUtils.RuleCreator<InternalEslintPluginRuleDocs>(
	(name) =>
		`https://github.com/pawelblaszczyk5/pawelblaszczyk.dev/tree/main/tooling/eslint-plugin/src/rules/${name}.ts`,
);

export const isEffectFnCallee = (callee: TSESTree.Node) =>
	callee.type === AST_NODE_TYPES.MemberExpression
	&& callee.object.type === AST_NODE_TYPES.Identifier
	&& callee.object.name === "Effect"
	&& callee.property.type === AST_NODE_TYPES.Identifier
	&& callee.property.name === "fn";
