import { RuleTester } from "@typescript-eslint/rule-tester";

import { rule } from "#src/rules/enforce-tagged-error-message.js";

const ruleTester = new RuleTester();

ruleTester.run("enforce-tagged-error-message", rule, {
	valid: [
		{
			name: "allows a message getter",
			code: /* ts */ `
				class NotFound extends Schema.TaggedError<NotFound>("id")("NotFound", {}) {
					override get message() {
						return "Not found.";
					}
				}
			`,
		},
		{
			name: "allows a message field",
			code: /* ts */ `class Failed extends Schema.TaggedError<Failed>("id")("Failed", { message: Schema.String }) {}`,
		},
		{ name: "ignores other classes", code: /* ts */ `class Other extends Schema.Class<Other>("Other")({}) {}` },
	],
	invalid: [
		{
			name: "reports a tagged error without a message",
			code: /* ts */ `class NotFound extends Schema.TaggedError<NotFound>("id")("NotFound", {}) {}`,
			errors: [{ messageId: "missingMessage", data: { name: "NotFound" } }],
		},
		{
			name: "reports a static message",
			code: /* ts */ `
				class NotFound extends Schema.TaggedError<NotFound>("id")("NotFound", {}) {
					static message = "Not found.";
				}
			`,
			errors: [{ messageId: "missingMessage", data: { name: "NotFound" } }],
		},
	],
});
