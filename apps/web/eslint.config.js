import { defineConfig } from "eslint/config";

import core from "@pawelblaszczyk.dev/eslint-config/core";
import lingui from "@pawelblaszczyk.dev/eslint-config/lingui";
import node from "@pawelblaszczyk.dev/eslint-config/node";
import stylex from "@pawelblaszczyk.dev/eslint-config/stylex";

const restrictImports = (files, restricted) => ({
	files,
	rules: {
		"no-restricted-imports": [
			"error",
			{
				patterns: restricted.map((directory) => ({
					regex: `^#src/${directory}/`,
					message: `Code in ${files[0]} can't depend on ${directory} code; move shared code to src/shared.`,
				})),
			},
		],
	},
});

export default defineConfig({
	extends: [
		core,
		node,
		stylex,
		lingui,
		restrictImports(["src/frontend/**"], ["backend"]),
		restrictImports(["src/backend/**"], ["frontend"]),
		restrictImports(["src/shared/**"], ["frontend", "backend"]),
		{ files: ["vite.config.ts", "src/entry.server.ts"], rules: { "import-x/no-default-export": "off" } },
	],
	ignores: ["eslint.config.js"],
	languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
});
