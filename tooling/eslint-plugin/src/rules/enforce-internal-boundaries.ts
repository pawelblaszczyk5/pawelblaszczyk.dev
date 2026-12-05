import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import path from "node:path";

import { createRule } from "#src/utils.js";

const SOURCE_ALIAS = "#src/";
const SOURCE_DIRECTORY = "src";
const INTERNAL = "internal";

const parseModuleName = (filename: string) => path.basename(filename).split(".")[0];

const parseImporterDirectory = (filename: string) => {
	const segments = path.dirname(path.resolve(filename)).split(path.sep);
	const sourceIndex = segments.lastIndexOf(SOURCE_DIRECTORY);

	return sourceIndex === -1 ? undefined : segments.slice(sourceIndex + 1);
};

export const rule = createRule({
	create: (context) => {
		const importerDirectory = parseImporterDirectory(context.filename);

		const checkSpecifier = (node: TSESTree.Node, specifier: string) => {
			if (!specifier.startsWith(SOURCE_ALIAS)) {
				return;
			}

			const segments = specifier.slice(SOURCE_ALIAS.length).split("/");
			const internalIndex = segments.lastIndexOf(INTERNAL);

			if (internalIndex === -1) {
				return;
			}

			const boundary = segments.slice(0, internalIndex);
			const isWithinBoundary =
				importerDirectory !== undefined && boundary.every((segment, index) => importerDirectory[index] === segment);

			if (isWithinBoundary) {
				return;
			}

			context.report({
				data: { boundary: [SOURCE_DIRECTORY, ...boundary].join("/"), specifier },
				messageId: "internalImport",
				node,
			});
		};

		return {
			ExportAllDeclaration: (node) => {
				checkSpecifier(node.source, node.source.value);
			},
			ExportNamedDeclaration: (node) => {
				if (node.source) {
					checkSpecifier(node.source, node.source.value);
				}
			},
			ImportDeclaration: (node) => {
				checkSpecifier(node.source, node.source.value);
			},
			ImportExpression: (node) => {
				if (node.source.type === AST_NODE_TYPES.Literal && typeof node.source.value === "string") {
					checkSpecifier(node.source, node.source.value);
				}
			},
			Program: (node) => {
				if (parseModuleName(context.filename) === INTERNAL) {
					context.report({ messageId: "internalModuleName", node });
				}
			},
		};
	},
	meta: {
		defaultOptions: [],
		docs: {
			description:
				"Enforces Go's `internal` directory rule: a module inside an `internal` directory can be imported only by files under that directory's parent. Modules can't be named `internal`, because the name is reserved for directories.",
			recommended: true,
			requiresTypeChecking: false,
		},
		messages: {
			internalImport:
				"`{{specifier}}` is internal to `{{boundary}}/`, so only files under `{{boundary}}/` can import it. Internal modules are implementation details that their owner can change freely, and importing them from outside couples this code to those details. Import a public module of `{{boundary}}/` instead. If this code needs something only an internal module provides, expose it through `{{boundary}}/`'s public API, or move this code under `{{boundary}}/`.",
			internalModuleName:
				"Don't name a module `internal`. The name is reserved for directories that hold private code, and a module with that name blurs which code is private. Move the code into an `internal/` directory, or give the module a name that describes what it does.",
		},
		schema: [],
		type: "problem",
	},
	name: "enforce-internal-boundaries",
});
