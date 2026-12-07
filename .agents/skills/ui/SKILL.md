---
name: ui
description: Use when creating or modifying frontend UI, components, interactions, or state.
---

# Effect UI

- The frontend uses Effect UI (`effect/ui`). Its guides ship with the package: start at `apps/web/node_modules/effect/ai-docs/src/90_ui/index.md`, read the basics guide, then the guide for the task. Follow their conventions unless this skill says otherwise, and check them before inventing a pattern.
- Frontend code lives in `apps/web/src/frontend`, backend code in `apps/web/src/backend`, and code both need in `apps/web/src/shared`. ESLint enforces these boundaries.
- Inspect existing UI and code patterns before implementing. Maintain visual and behavioral consistency.
- Avoid changing the design system unless requested. Discuss necessary deviations or blockers before proceeding.

# Components

- Keep components small, simple, and presentation-focused. Views derive UI from props, the Model, queries, and shared values; logic beyond that belongs in `update`, Commands, or services.
- Prefer plain view functions (`<M>(h: Html.H<M>, options) => ...`) for markup without state, and components for anything that owns a Model, queries, or Layers.
- A component that provides its own domain Layers exports the version without them as `...NoDeps` and the plain name with them provided through `Component.provide`. Platform services such as the Router and HTTP client come from the entries, so they never call for a `...NoDeps` export.
- Keep DOM structure minimal; avoid unnecessary wrappers. When only part of the markup depends on a value, match on that part rather than repeating the surrounding elements in every branch.

# Styling

- Use StyleX with design-system tokens, passing `stylex.attrs(...)` to `.attrs()`. Each component or view function gets its own `stylex.create` declaration.
- Prefer sharing components and view functions over sharing StyleX styles.
- Use the design-system `Icon(h, { name, style })` for icons. Add a missing one with the `add-icon` skill.

# Text and i18n

- Every user-facing string goes through Lingui. Read the translator from the provider with `reads: { i18n: I18nProvider }` and translate with ``h.reads.i18n._(msg`…`)`` in `view` and ``$.reads.i18n._(msg`…`)`` in `head`. Use `plural` inside `msg` for counts.
- Format numbers and dates with `Intl` using `i18n.locale`; Lingui's `i18n.number` and `i18n.date` are deprecated. Dates rendered on the server need an explicit `timeZone`, or the server and browser format them differently and hydration doesn't match.
- `head` can read `reads` only because of the local patch in `patches/effect.patch`. Keep the patch until Effect UI supports it.
- Run `pnpm run extract-translations` after changing messages.

# State and data

- Keep state where it belongs: the backend for authoritative data, the route for navigational state, and the Model for ephemeral UI state. Don't copy queries or shared values into the Model.
- Load backend data with queries backed by `WebRpcClient`. Key each query as `<feature>/<Name>`, independent of the directory structure, and give each `Query.Service` an explicit `staleTime` as a `Duration`. Stream queries (`Query.StreamService`) have no `staleTime`.
- Share state with a subtree through a headless owner's `shares` and readers' `reads`. Use Effect Atoms only when code outside the component tree reads or writes the state, or when state must outlive its owner, such as a preview kept between one page unmounting and the next mounting.
- Avoid introducing services or shared state mechanisms for simple local UI concerns.

# Quality and interactions

- Favor type-safe implementations that provide strong confidence through linting and typechecking. Add focused tests for behavior that types cannot adequately verify.
- Check server rendering and hydration for UI changes: the server-rendered HTML and the hydrated page must match.
- Make interactions feel responsive with subtle motion and clear feedback, including hover, selection, overlays, and disclosure transitions. Respect reduced-motion preferences.
