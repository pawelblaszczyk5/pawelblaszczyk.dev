---
name: ui
description: Use when creating or modifying frontend UI, components, interactions, or state.
---

# General

- Follow modern React practices, especially Suspense and transitions for asynchronous rendering and responsive interactions. React Compiler is enabled; avoid manual memoization by default.
- Use React Aria Components for accessible primitives, shared design system components, and StyleX with design system tokens.
- Avoid changing the design system unless requested. Discuss necessary deviations or blockers before proceeding.
- Inspect existing UI and code patterns before implementing. Maintain visual and behavioral consistency.
- Keep DOM structure minimal; avoid unnecessary wrappers.

# Components and styling

- Keep components small, simple, and presentation-focused. Component logic should primarily derive UI from props, state, and atoms, with minimal application logic.
- Prefer composable components with low abstraction levels. Extract cohesive UI sections even when they aren't reusable.
- Prefer sharing components over sharing StyleX styles.
- Each component should have its own `stylex.create` declaration, even when multiple components live in the same file.

# State and Effect

- Keep state where it belongs: backend for authoritative data, URL for navigational state, and React for ephemeral UI state. Avoid duplicating state unnecessarily.
- Effect is used throughout the frontend. Prefer its data types, pattern matching, and standard library utilities when they improve clarity.
- Use Effect Atoms for reactive state and backend API access through HttpApiClient, including mutations. Use Reactivity keys for query invalidation.
- Atoms share an application-wide registry through context, also accessible in React Router loaders, actions, and middleware.
- Use Effect services exposed through module-specific Atom runtimes for substantial application logic or shared state that doesn't belong in individual components.
- Avoid introducing services or shared state mechanisms for simple local UI concerns.

# Quality and interactions

- Favor type-safe implementations that provide strong confidence through linting and typechecking. Add focused tests for behavior that types cannot adequately verify.
- Make interactions feel responsive with subtle motion and clear feedback, including hover, selection, overlays, and disclosure transitions. Respect reduced-motion preferences.
