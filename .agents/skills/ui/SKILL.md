---
name: ui
description: Use when creating or modifying frontend UI, components, interactions, or state.
---

# Effect UI

- The frontend uses Effect UI (`effect/ui`). Its guides ship with the package in its `ai-docs`. It provides guidance for all aspects of the framework. Always read it and follow their conventions unless this skill says otherwise, and check them before inventing a pattern.
- Use Effect UI Kit for accessible primitives, shared design system components, and StyleX with design system tokens.
- Avoid changing the design system unless requested. Discuss necessary deviations or blockers before proceeding.
- Inspect existing UI and code patterns before implementing. Maintain visual and behavioral consistency.
- Keep DOM structure minimal; avoid unnecessary wrappers.

# Components and styling

- Keep components small, simple, and presentation-focused. Views derive UI from props, the Model, queries, and shared values; logic beyond that belongs in `update`, Commands, or services.
- Prefer sharing components and view functions over sharing StyleX styles. Each component or view function gets its own `stylex.create` declaration.

# State and data

- Keep state where it belongs: the backend for authoritative data, the route for navigational state, and the Model for ephemeral UI state. Don't copy queries or shared values into the Model.
- Avoid introducing services or shared state mechanisms for simple local UI concerns.

# Quality and interactions

- Favor type-safe implementations that provide strong confidence through linting and typechecking.
- Check server rendering and hydration for UI changes: the server-rendered HTML and the hydrated page must match.
- Make interactions feel responsive with subtle motion and clear feedback, including hover, selection, overlays, and disclosure transitions. Respect reduced-motion preferences.
