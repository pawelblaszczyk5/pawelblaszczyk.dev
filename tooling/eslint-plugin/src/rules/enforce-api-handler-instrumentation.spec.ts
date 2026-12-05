import { RuleTester } from "@typescript-eslint/rule-tester";

import { rule } from "#src/rules/enforce-api-handler-instrumentation.js";

const ruleTester = new RuleTester();

ruleTester.run("enforce-api-handler-instrumentation", rule, {
	valid: [
		{
			name: "allows the correct span name",
			code: /* ts */ `
				HttpApiBuilder.group(
					Api,
					"Users",
					Effect.fn(function* (handlers) {
						return handlers.handleAll({ list: Effect.fn("Users.list")(function* () {}) });
					}),
				);
			`,
		},
		{
			name: "allows handleAll calls outside API groups",
			code: /* ts */ ` handlers.handleAll({ list: Effect.fn(function* () {}) }); `,
		},
	],
	invalid: [
		{
			name: "instruments an unnamed API handler",
			code: /* ts */ `
				HttpApiBuilder.group(
					Api,
					"Users",
					Effect.fn(function* (handlers) {
						return handlers.handleAll({ list: Effect.fn(function* () {}) });
					}),
				);
			`,
			errors: [{ messageId: "missing", data: { expected: "Users.list" } }],
			output: /* ts */ `
				HttpApiBuilder.group(
					Api,
					"Users",
					Effect.fn(function* (handlers) {
						return handlers.handleAll({ list: Effect.fn("Users.list")(function* () {}) });
					}),
				);
			`,
		},
		{
			name: "corrects a mismatched span name",
			code: /* ts */ `
				HttpApiBuilder.group(
					Api,
					"Users",
					Effect.fn(function* (handlers) {
						return handlers.handleAll({ list: Effect.fn("Wrong.list")(function* () {}) });
					}),
				);
			`,
			errors: [{ messageId: "mismatch", data: { actual: "Wrong.list", expected: "Users.list" } }],
			output: /* ts */ `
				HttpApiBuilder.group(
					Api,
					"Users",
					Effect.fn(function* (handlers) {
						return handlers.handleAll({ list: Effect.fn("Users.list")(function* () {}) });
					}),
				);
			`,
		},
		{
			name: "instruments quoted endpoint keys",
			code: /* ts */ `
				HttpApiBuilder.group(
					Api,
					"Users",
					Effect.fn(function* (handlers) {
						return handlers.handleAll({ "find-by-id": Effect.fn(function* () {}) });
					}),
				);
			`,
			errors: [{ messageId: "missing", data: { expected: "Users.find-by-id" } }],
			output: /* ts */ `
				HttpApiBuilder.group(
					Api,
					"Users",
					Effect.fn(function* (handlers) {
						return handlers.handleAll({ "find-by-id": Effect.fn("Users.find-by-id")(function* () {}) });
					}),
				);
			`,
		},
		{
			name: "keeps handler names scoped to their API group",
			code: /* ts */ `
				HttpApiBuilder.group(
					Api,
					"Users",
					Effect.fn(function* (handlers) {
						return handlers.handleAll({
							findByReference: Effect.fn(function* () {}),
							listForCustomer: Effect.fn(function* () {}),
						});
					}),
				);
				HttpApiBuilder.group(
					Api,
					"Orders",
					Effect.fn(function* (handlers) {
						return handlers.handleAll({ get: Effect.fn(function* () {}) });
					}),
				);
			`,
			errors: [
				{ messageId: "missing", data: { expected: "Users.findByReference" } },
				{ messageId: "missing", data: { expected: "Users.listForCustomer" } },
				{ messageId: "missing", data: { expected: "Orders.get" } },
			],
			output: /* ts */ `
				HttpApiBuilder.group(
					Api,
					"Users",
					Effect.fn(function* (handlers) {
						return handlers.handleAll({
							findByReference: Effect.fn("Users.findByReference")(function* () {}),
							listForCustomer: Effect.fn("Users.listForCustomer")(function* () {}),
						});
					}),
				);
				HttpApiBuilder.group(
					Api,
					"Orders",
					Effect.fn(function* (handlers) {
						return handlers.handleAll({ get: Effect.fn("Orders.get")(function* () {}) });
					}),
				);
			`,
		},
	],
});
