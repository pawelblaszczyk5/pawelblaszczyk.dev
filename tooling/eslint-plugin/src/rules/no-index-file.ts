import path from "node:path";

import { createRule } from "#src/utils.js";

const parseFilename = (filename: string) => {
	const resolvedFilename = path.resolve(filename);
	const extension = path.extname(resolvedFilename);

	return path.basename(resolvedFilename, extension);
};

export const rule = createRule({
	create: (context) => ({
		Program: (node) => {
			const parsed = parseFilename(context.filename);

			const isIndex = parsed === "index";

			if (!isIndex) {
				return;
			}

			context.report({ messageId: "noIndexFile", node });
		},
	}),
	meta: {
		defaultOptions: [],
		docs: {
			description:
				"Disallows `index.ts` files. Bundlers and some module resolution modes resolve a directory import to its index file implicitly, which hides a module's entry point, so entry points are named `mod.ts` instead.",
			recommended: true,
			requiresTypeChecking: false,
		},
		messages: {
			noIndexFile:
				"Rename this file from `index.ts` to `mod.ts`. Bundlers and some module resolution modes resolve a directory import to its `index` file implicitly, which hides the module's real entry point. This codebase names entry points `mod.ts` and imports them by full path, e.g. `#src/modules/feature/mod.js`.",
		},
		schema: [],
		type: "problem",
	},
	name: "no-index-file",
});
