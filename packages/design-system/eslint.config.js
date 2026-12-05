import { defineConfig } from "eslint/config";

import core from "@pawelblaszczyk.dev/eslint-config/core";
import stylex from "@pawelblaszczyk.dev/eslint-config/stylex";

export default defineConfig({
	languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
	extends: [core, stylex],
	ignores: ["eslint.config.js"],
});
