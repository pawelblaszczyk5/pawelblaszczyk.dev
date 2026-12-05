import { AST_NODE_TYPES, ESLintUtils, type TSESTree } from "@typescript-eslint/utils";
import { Array, Option } from "effect";
import ts from "typescript";

import { createRule } from "#src/utils.js";

// cspell:ignore unappend unprepend
const replacements = new Map([
	["at", "get with a nonnegative index, or Array.last for the last element"],
	["concat", "appendAll"],
	["every", "every"],
	["filter", "filter"],
	["find", "findFirst"],
	["findIndex", "findFirstIndex"],
	["findLast", "findLast"],
	["findLastIndex", "findLastIndex"],
	["flat", "flatten"],
	["flatMap", "flatMap"],
	["forEach", "forEach"],
	["includes", "contains"],
	["indexOf", "findFirstIndex with an equality predicate"],
	["isArray", "isArray"],
	["join", "join"],
	["lastIndexOf", "findLastIndex with an equality predicate"],
	["map", "map"],
	["pop", "unappend on a non-empty array to get the remainder and last element"],
	["push", "append or Array.appendAll and keep the returned array"],
	["reduce", "reduce"],
	["reduceRight", "reduceRight"],
	["reverse", "reverse"],
	["shift", "unprepend on a non-empty array to get the first element and remainder"],
	["some", "some"],
	["sort", "sort"],
	["toReversed", "reverse"],
	["toSorted", "sort"],
	["unshift", "prepend or Array.prependAll and keep the returned array"],
	["with", "replace with a nonnegative index and handle its Option result"],
]);

export const rule = createRule({
	create: (context) => {
		const services = ESLintUtils.getParserServices(context);
		const checker = services.program.getTypeChecker();

		const reportMethod = (symbol: ts.Symbol | undefined, property: TSESTree.Node) => {
			const methodDeclaration = symbol?.valueDeclaration;

			if (!methodDeclaration || !ts.isMethodSignature(methodDeclaration)) {
				return;
			}

			const isNative = Array.every(symbol.getDeclarations() ?? [methodDeclaration], (declaration) => {
				if (!services.program.isSourceFileDefaultLibrary(declaration.getSourceFile())) {
					return false;
				}

				const owner = checker.getTypeAtLocation(declaration.parent).getSymbol()?.getName();

				return owner === "Array" || owner === "ReadonlyArray" || owner === "ArrayConstructor";
			});

			if (isNative) {
				const method = methodDeclaration.name.getText();
				const replacement = replacements.get(method);

				if (replacement) {
					context.report({ data: { method, replacement }, messageId: "preferEffectArray", node: property });
				} else {
					context.report({ data: { method }, messageId: "nativeArrayMethod", node: property });
				}
			}
		};

		const checkProperty = (object: TSESTree.Node, property: TSESTree.Node, computed: boolean) => {
			const receiver = checker.getNonNullableType(services.getTypeAtLocation(object));

			if (receiver.flags & (ts.TypeFlags.Any | ts.TypeFlags.Never)) {
				return;
			}

			const checkName = (name: string) => {
				if (name === "length" && checker.isArrayLikeType(receiver)) {
					context.report({ messageId: "nativeArrayLength", node: property });
				} else {
					reportMethod(receiver.getProperty(name), property);
				}
			};

			if (!computed && property.type === AST_NODE_TYPES.Identifier) {
				checkName(property.name);
				return;
			}

			const propertyType = services.getTypeAtLocation(property);
			const key = checker.getBaseConstraintOfType(propertyType) ?? propertyType;

			const parts = key.isUnion() ? key.types : [key];
			const isIndex = Array.some(
				parts,
				(part) =>
					Boolean(part.flags & ts.TypeFlags.NumberLike)
					|| (part.isStringLiteral() && /^(?:0|[1-9]\d*)$/u.test(part.value)),
			);

			if (isIndex && checker.isArrayLikeType(receiver)) {
				context.report({ messageId: "nativeArrayIndex", node: property });
				return;
			}

			Array.forEach(parts, (part) => {
				if (part.isStringLiteral()) {
					checkName(part.value);
				} else if (part.flags & ts.TypeFlags.UniqueESSymbol) {
					const symbol = Array.findFirst(
						receiver.getProperties(),
						(candidate) => candidate.escapedName === (part as ts.UniqueESSymbolType).escapedName,
					);
					reportMethod(Option.getOrUndefined(symbol), property);
				}
			});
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
			description: "Prefer Effect operations over native array methods, length access, and indexed access.",
			recommended: true,
			requiresTypeChecking: true,
		},
		messages: {
			nativeArrayIndex:
				'Replace this index access with `Array.get(xs, index)` from "effect", or `Array.replace(xs, index, value)` for an update. Native indexing returns `undefined` for a missing element without the type saying so, while `Array.get` returns an `Option` that makes the missing case explicit. For the first or last element, use `Array.head` or `Array.last`.',
			nativeArrayLength:
				"Replace `.length` with an Effect `Array` helper: `Array.isArrayEmpty(xs)` or `Array.isArrayNonEmpty(xs)` for emptiness checks, which also narrow the type, or `Array.length(xs)` when you need the count.",
			nativeArrayMethod:
				'Replace the native array method `{{method}}` with an Effect `Array` operation from "effect", or rewrite the loop with `Array.forEach` or `Array.reduce`. Native methods mix in-place mutation with `undefined`-returning lookups, while Effect\'s helpers return new arrays and `Option` results, and work data-last in `pipe`.',
			preferEffectArray:
				'Replace the native array method `{{method}}` with `Array.{{replacement}}` from "effect". Effect\'s helpers never mutate their input, return `Option` instead of `undefined` for lookups, and work data-last in `pipe`.',
		},
		schema: [],
		type: "problem",
	},
	name: "prefer-effect-array",
});
