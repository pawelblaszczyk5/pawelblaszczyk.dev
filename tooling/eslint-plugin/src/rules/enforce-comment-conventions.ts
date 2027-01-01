import type { TSESTree } from "@typescript-eslint/utils";

import { DateTime, Option, pipe } from "effect";

import { createRule } from "#src/utils.js";

const NOTE_PATTERN = /^ NOTE \S/u;
const TODO_PATTERN = /^ TODO \[(?<date>\d{4}-\d{2}-\d{2})\] \S/u;
const LINE_DIRECTIVE_PATTERN =
	/^ (?:eslint-disable-next-line|@ts-expect-error|@effect-diagnostics-next-line|prettier-ignore|cspell:[a-z-]+)(?: |$)/u;
const BLOCK_DIRECTIVE_PATTERN = /^ eslint-(?:disable|enable) /u;
const EMBEDDED_LANGUAGE_PATTERN = /^ (?:js|ts|tsx) $/u;

const isJsDoc = (comment: TSESTree.Comment) => comment.type === "Block" && comment.value.startsWith("*");

const isAllowedWithoutDate = (comment: TSESTree.Comment) =>
	comment.type === "Line" ?
		NOTE_PATTERN.test(comment.value) || LINE_DIRECTIVE_PATTERN.test(comment.value)
	:	isJsDoc(comment) || BLOCK_DIRECTIVE_PATTERN.test(comment.value) || EMBEDDED_LANGUAGE_PATTERN.test(comment.value);

const parseDate = (date: string) =>
	pipe(
		DateTime.make(date),
		Option.filter((dateTime) => DateTime.formatIsoDateUtc(dateTime) === date),
	);

export const rule = createRule({
	create: (context) => ({
		Program: () => {
			const today = DateTime.startOf(DateTime.nowUnsafe(), "day");

			for (const comment of context.sourceCode.getAllComments()) {
				if (isAllowedWithoutDate(comment)) {
					continue;
				}

				const todoDate = comment.type === "Line" ? TODO_PATTERN.exec(comment.value)?.groups?.["date"] : undefined;

				if (todoDate === undefined) {
					context.report({ loc: comment.loc, messageId: "invalidComment" });

					continue;
				}

				const parsedDate = parseDate(todoDate);

				if (Option.isNone(parsedDate)) {
					context.report({ data: { date: todoDate }, loc: comment.loc, messageId: "invalidTodoDate" });

					continue;
				}

				if (DateTime.isLessThan(parsedDate.value, today)) {
					context.report({ data: { date: todoDate }, loc: comment.loc, messageId: "expiredTodo" });
				}
			}
		},
	}),
	meta: {
		defaultOptions: [],
		docs: {
			description:
				"Restricts comments to `// NOTE` notes, dated `// TODO [YYYY-MM-DD]` reminders, JSDoc and tooling directives, so explanations live in code and planned work doesn't go stale.",
			recommended: true,
			requiresTypeChecking: false,
		},
		messages: {
			expiredTodo:
				"This TODO expired on {{date}}. Do the planned work and remove the comment, or move the date if the work is still planned.",
			invalidComment:
				"Use one of the allowed comment forms: `// NOTE <text>` for essential context the code can't express, `// TODO [YYYY-MM-DD] <text>` for planned work, JSDoc (`/** ... */`), or a tooling directive (`eslint-disable`, `@ts-expect-error`, `@effect-diagnostics-next-line`, `cspell:`, `prettier-ignore`, or an embedded language tag such as `/* ts */`). Write NOTE and TODO in uppercase after a single space, without a colon. Before adding a NOTE, check whether a clearer name, type or structure makes it unnecessary.",
			invalidTodoDate:
				"`{{date}}` isn't a valid calendar date. Use the `YYYY-MM-DD` format, e.g. `// TODO [2027-01-15] Remove the legacy endpoint`.",
		},
		schema: [],
		type: "suggestion",
	},
	name: "enforce-comment-conventions",
});
