# pawelblaszczyk.dev portfolio

## Implementation

- Before implementing, inspect relevant code and nearby modules to understand existing architecture, conventions, and domain context. Treat existing implementations as references, not unquestionable standards. Preserve architectural consistency while exercising independent judgment to avoid perpetuating unnecessary complexity or poor patterns.
- Resolve questions the codebase can answer yourself; clarify unclear requirements, important assumptions, and consequential tradeoffs with the user before proceeding.
- Implement current requirements using existing library capabilities. Look for suitable Effect modules and primitives before building custom solutions, and check library documentation before adding wrappers or custom machinery.
- Simplify before extracting helpers. Add abstractions only when they remove meaningful complexity or express a domain concept; shortening callers alone is insufficient. Prefer small, clear repetition over hidden behavior or weakened types.
- Keep service APIs small and focused on caller needs. Expose domain-level operations, inputs, outputs, and errors; hide internal libraries, collaborating services, and sequencing.
- Follow Go's `internal` directory convention at every level, from packages to individual modules and features: code in an `internal/` directory is private to its parent directory. Keep implementation details there and expose only what callers need from the files next to it.
- Trust validated types and established invariants. Guard only against concrete, reachable failures; avoid redundant checks and fallbacks that conceal programming errors.

## Scope and complexity

- Aim for the smallest complete solution that satisfies the actual requirements. Don't expand scope to cover speculative needs, hypothetical edge cases, or future flexibility without a concrete reason.
- Question complexity before accommodating it. When a solution becomes complicated, reconsider the assumptions and scope rather than automatically introducing more mechanisms.
- Distinguish necessary correctness, security, and realistic failure handling from speculative robustness. Not every conceivable edge case needs a solution.
- When challenged about complexity, reconsider the problem from first principles and look for what can be removed. Don't justify complexity by inventing additional scenarios.
- If ambiguity materially changes the solution's scope or complexity, clarify the intended boundaries instead of silently choosing the most comprehensive interpretation.

## Code style

- Group related statements into visual paragraphs. Separate distinct steps, guard clauses, and final returns with blank lines.
- Keep clear expressions, small callbacks, and cohesive Effect pipelines compact. Name intermediate results and conditions when they make meaningful steps easier to follow.
- Treat the need for explanatory comments as a signal to reconsider code readability. Before adding one, look for ways to make the logic self-explanatory through clearer naming, simpler control flow, or explicit domain concepts.
- During self-review, revisit dense expressions and comments that merely describe what the code does. Prefer improving the implementation over explaining unnecessary complexity. Keep comments for important reasoning or context that code cannot express clearly.
- Avoid unnecessary destructuring. Prefer accessing properties through their objects to preserve context and readability.
- Define functions that return an Effect with `Effect.fn`, or `Effect.fnUntraced` for helpers that shouldn't create a span, instead of arrow functions returning `Effect.gen`.
- Express durations with explicit `Duration` constructors such as `Duration.minutes(1)`, not strings or bare numbers.

## Workflow

- Use pnpm and root Turborepo scripts without manual package filtering. Before finishing, run relevant checks and report failures or checks you could not run.
- Add or update tests only when explicitly requested or when extending existing tests for the specific module being changed. Tests in neighboring modules do not justify a new suite.
- Add or update documentation only when explicitly requested or when the changed area is already documented.
- Keep changes focused on the task and necessary supporting changes. Do not refactor unrelated code solely to apply these conventions.
