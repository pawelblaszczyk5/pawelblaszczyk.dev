import { AST_NODE_TYPES, ESLintUtils, type TSESTree } from "@typescript-eslint/utils";
import { Array } from "effect";

import { createRule } from "#src/utils.js";

const replacements = new Map([
	["entries", "Record.toEntries"],
	["fromEntries", "Record.fromEntries"],
	["hasOwn", "Record.has"],
	["keys", "Record.keys or Struct.keys"],
	["values", "Record.values"],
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

			const isObjectMethod = Array.every(
				declarations,
				(declaration) =>
					services.program.isSourceFileDefaultLibrary(declaration.getSourceFile())
					&& checker.getTypeAtLocation(declaration.parent).getSymbol()?.getName() === "ObjectConstructor",
			);

			if (isObjectMethod) {
				context.report({ data: { method, replacement }, messageId: "preferEffectRecord", node: property });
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
			description: "Prefer Effect's Record and Struct modules over native Object utilities.",
			recommended: true,
			requiresTypeChecking: true,
		},
		messages: {
			preferEffectRecord:
				'Replace `Object.{{method}}` with `{{replacement}}` from "effect". This is a house style rule: the codebase uses Effect\'s `Record` and `Struct` helpers instead of native `Object` utilities, and they compose in `pipe`. `Record.keys`, `Struct.keys` and `Record.toEntries` also keep the key type, which `Object.keys` and `Object.entries` widen to `string`.',
		},
		schema: [],
		type: "problem",
	},
	name: "prefer-effect-record",
});
