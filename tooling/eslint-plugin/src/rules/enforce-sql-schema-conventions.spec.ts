import { RuleTester } from "@typescript-eslint/rule-tester";

import { rule } from "#src/rules/enforce-sql-schema-conventions.js";

const ruleTester = new RuleTester();

const query = /* ts */ `
	const FindUserRequest = User.select.mapFields(Struct.pick(["id"]));
	const FindUserResult = User.select;
	const findUser = SqlSchema.findOneOption({
		execute: (request) => sql\`
			SELECT
				*
			FROM
				USERS
			WHERE
				ID = \${request.id}
		\`,
		Request: FindUserRequest,
		Result: FindUserResult,
	});
`;

ruleTester.run("enforce-sql-schema-conventions", rule, {
	valid: [
		{
			name: "allows matching schema names and calls with Request.make",
			code: /* ts */ `${query} findUser(FindUserRequest.make({ id }));`,
		},
		{
			name: "allows void queries without a Result",
			code: /* ts */ `
				const RemoveUserRequest = User.select.mapFields(Struct.pick(["id"]));
				const removeUser = SqlSchema.void({ execute: () => sql\`\`, Request: RemoveUserRequest });
				removeUser(RemoveUserRequest.make({ id }));
			`,
		},
		{
			name: "allows calls without a request",
			code: /* ts */ `
				const ListUsersRequest = Schema.Void;
				const ListUsersResult = User.select;
				const listUsers = SqlSchema.findAll({
					execute: () => sql\`\`,
					Request: ListUsersRequest,
					Result: ListUsersResult,
				});
				listUsers();
			`,
		},
		{
			name: "allows calls in nested functions",
			code: /* ts */ `${query} const run = Effect.fn(function* () { return yield* findUser(FindUserRequest.make({ id })); });`,
		},
	],
	invalid: [
		{
			name: "reports a misnamed Request",
			code: /* ts */ `
				const UserRequest = User.select;
				const FindUserResult = User.select;
				const findUser = SqlSchema.findOne({ execute: () => sql\`\`, Request: UserRequest, Result: FindUserResult });
			`,
			errors: [{ messageId: "schemaName", data: { expected: "FindUserRequest", key: "Request" } }],
		},
		{
			name: "reports an inline Result",
			code: /* ts */ `
				const CountRequest = User.select;
				const count = SqlSchema.findOne({
					execute: () => sql\`\`,
					Request: CountRequest,
					Result: Schema.Struct({ count: Schema.Number }),
				});
			`,
			errors: [{ messageId: "schemaName", data: { expected: "CountResult", key: "Result" } }],
		},
		{
			name: "reports a query that isn't assigned to a const",
			code: /* ts */ `
				const ListRequest = User.select;
				const ListResult = User.select;
				const list = (kind) => SqlSchema.findAll({ execute: () => sql\`\`, Request: ListRequest, Result: ListResult });
			`,
			errors: [{ messageId: "notAssigned" }],
		},
		{
			name: "reports a plain object request",
			code: /* ts */ `${query} findUser({ id });`,
			errors: [{ messageId: "requestNotMade", data: { query: "findUser", request: "FindUserRequest" } }],
		},
		{
			name: "reports a request made with a different schema",
			code: /* ts */ `${query} findUser(User.select.make({ id }));`,
			errors: [{ messageId: "requestNotMade", data: { query: "findUser", request: "FindUserRequest" } }],
		},
		{
			name: "reports a request passed by reference",
			code: /* ts */ `${query} const request = FindUserRequest.make({ id }); findUser(request);`,
			errors: [{ messageId: "requestNotMade", data: { query: "findUser", request: "FindUserRequest" } }],
		},
		{
			name: "reports a query passed around instead of called",
			code: /* ts */ `${query} Effect.forEach(requests, findUser);`,
			errors: [{ messageId: "notCalledDirectly", data: { query: "findUser" } }],
		},
	],
});
