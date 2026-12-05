import { AST_NODE_TYPES, ESLintUtils, type TSESTree } from "@typescript-eslint/utils";
import { Array } from "effect";

import { createRule } from "#src/utils.js";

const replacements = new Map([
	["at", "at"],
	["charAt", "charAt"],
	["charCodeAt", "charCodeAt"],
	["codePointAt", "codePointAt"],
	["concat", "concat"],
	["endsWith", "endsWith"],
	["includes", "includes"],
	["indexOf", "indexOf"],
	["lastIndexOf", "lastIndexOf"],
	["localeCompare", "localeCompare"],
	["match", "match"],
	["matchAll", "matchAll"],
	["normalize", "normalize"],
	["padEnd", "padEnd"],
	["padStart", "padStart"],
	["repeat", "repeat"],
	["replace", "replace"],
	["replaceAll", "replaceAll"],
	["search", "search"],
	["slice", "slice"],
	["split", "split"],
	["startsWith", "startsWith"],
	["substring", "substring"],
	["toLocaleLowerCase", "toLocaleLowerCase"],
	["toLocaleUpperCase", "toLocaleUpperCase"],
	["toLowerCase", "toLowerCase"],
	["toUpperCase", "toUpperCase"],
	["trim", "trim"],
	["trimEnd", "trimEnd"],
	["trimLeft", "trimStart"],
	["trimRight", "trimEnd"],
	["trimStart", "trimStart"],
]);

export const rule = createRule({
	create: (context) => {
		const services = ESLintUtils.getParserServices(context);
		const checker = services.program.getTypeChecker();

		const checkProperty = (object: TSESTree.Node, property: TSESTree.Node, computed: boolean) => {
			const propertyType = computed ? services.getTypeAtLocation(property) : undefined;
			const method =
				!computed && property.type === AST_NODE_TYPES.Identifier ? property.name
				: property.type === AST_NODE_TYPES.Literal && typeof property.value === "string" ? property.value
				: propertyType?.isStringLiteral() ? propertyType.value
				: undefined;

			const replacement = method && replacements.get(method);

			if (!method || !replacement) {
				return;
			}

			const type = checker.getNonNullableType(services.getTypeAtLocation(object));
			const declarations = checker.getPropertyOfType(type, method)?.getDeclarations();

			if (!declarations?.length) {
				return;
			}

			const isStringMethod = Array.every(
				declarations,
				(declaration) =>
					services.program.isSourceFileDefaultLibrary(declaration.getSourceFile())
					&& checker.getTypeAtLocation(declaration.parent).getSymbol()?.getName() === "String",
			);

			if (isStringMethod) {
				context.report({ data: { method, replacement }, messageId: "preferEffectString", node: property });
			}
		};

		return {
			MemberExpression: (node) => {
				checkProperty(node.object, node.property, node.computed);
			},
			Property: (node) => {
				if (node.parent.type === AST_NODE_TYPES.ObjectPattern) {
					checkProperty(node.parent, node.key, node.computed || node.key.type === AST_NODE_TYPES.Literal);
				}
			},
		};
	},
	meta: {
		defaultOptions: [],
		docs: {
			description: "Prefer Effect's String module over native string methods.",
			recommended: true,
			requiresTypeChecking: true,
		},
		messages: {
			preferEffectString:
				'Replace `String.prototype.{{method}}` with `String.{{replacement}}` from "effect", e.g. `pipe(value, String.{{replacement}}(...))`. Effect\'s string helpers are curried for `pipe`, and lookups return `Option` instead of `-1` or `undefined`.',
		},
		schema: [],
		type: "problem",
	},
	name: "prefer-effect-string",
});
