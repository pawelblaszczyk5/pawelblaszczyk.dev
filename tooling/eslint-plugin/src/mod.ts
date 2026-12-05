import type { RuleModule } from "@typescript-eslint/utils/ts-eslint";
import type { ESLint, Linter } from "eslint";

import { rules } from "#src/rules/mod.js";

type RuleKey = keyof typeof rules;

interface Plugin extends Omit<ESLint.Plugin, "rules"> {
	configs: { recommended: Linter.Config };
	rules: Record<RuleKey, RuleModule<string, Array<unknown>>>;
}

const plugin = { configs: {} as Plugin["configs"], rules } satisfies Plugin;

// eslint-disable-next-line fp/no-mutating-assign -- this way I can easily extend defined configs, without getting into circular references
Object.assign(plugin.configs, {
	recommended: {
		plugins: { internal: plugin },
		rules: {
			"internal/enforce-api-handler-instrumentation": "error" as const,
			"internal/enforce-blank-line-after-declaration": "error" as const,
			"internal/enforce-catch-at-error-source": "error" as const,
			"internal/enforce-comment-conventions": "error" as const,
			"internal/enforce-internal-boundaries": "error" as const,
			"internal/enforce-service-method-instrumentation": "error" as const,
			"internal/enforce-sql-schema-conventions": "error" as const,
			"internal/enforce-stylex-props": "error" as const,
			"internal/enforce-tagged-error-message": "error" as const,
			"internal/no-catch-all": "error" as const,
			"internal/no-index-file": "error" as const,
			"internal/no-spread": "error" as const,
			"internal/prefer-effect-array": "error" as const,
			"internal/prefer-effect-predicate": "error" as const,
			"internal/prefer-effect-record": "error" as const,
			"internal/prefer-effect-string": "error" as const,
		},
	},
});

export default plugin;
