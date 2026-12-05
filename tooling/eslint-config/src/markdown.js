import markdown from "@eslint/markdown";
import { defineConfig } from "eslint/config";

export default defineConfig({
	name: "pawelblaszczyk.dev/markdown",
	files: ["**/*.{md,mdx}"],
	plugins: { markdown },
	language: "markdown/gfm",
	languageOptions: { frontmatter: "yaml" },
	rules: {
		"markdown/fenced-code-language": "error",
		"markdown/heading-increment": "error",
		"markdown/no-bare-urls": "error",
		"markdown/no-duplicate-definitions": "error",
		"markdown/no-duplicate-headings": "error",
		"markdown/no-empty-definitions": "error",
		"markdown/no-empty-images": "error",
		"markdown/no-empty-links": "error",
		"markdown/no-html": "error",
		"markdown/no-invalid-label-refs": "error",
		"markdown/no-missing-atx-heading-space": "error",
		"markdown/no-missing-label-refs": "error",
		"markdown/no-missing-link-fragments": "error",
		"markdown/no-multiple-h1": "error",
		"markdown/no-reference-like-urls": "error",
		"markdown/no-reversed-media-syntax": "error",
		"markdown/no-space-in-emphasis": "error",
		"markdown/no-unused-definitions": "error",
		"markdown/require-alt-text": "error",
		"markdown/table-column-count": "error",
	},
});
