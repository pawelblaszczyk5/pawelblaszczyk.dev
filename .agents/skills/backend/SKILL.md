---
name: backend
description: Use when implementing or modifying backend services, APIs, persistence, or integrations.
---

# Architecture

- Think interface-first. For substantial new services or APIs with unclear requirements, establish and agree on the service contract or API schema before implementing the internals.
- Keep service APIs small and focused on caller needs. Expose domain-level operations, inputs, outputs, and errors while hiding implementation details, dependencies, and sequencing.
- Keep SQL operations in dedicated stores. Expose focused, purpose-built queries rather than generic repository or CRUD abstractions.
- Encapsulate third-party integrations behind our own domain-oriented interfaces. Avoid leaking provider-specific APIs, types, and errors into application logic.
- Prefer existing Effect modules and primitives over custom implementations when they fit the problem.

# Errors

- Model expected, actionable failures as typed errors. Keep error types specific and meaningful to callers.
- Turn unexpected or unrecoverable failures into defects rather than unnecessarily expanding service error channels.
- Infrastructure failures such as unexpected SQL errors can generally become defects, but preserve expected conflicts or failures that callers can meaningfully handle.
- Treat failures of internally constructed, type-checked values as invariant violations. Distinguish these from validation or decoding failures at external boundaries, which should be handled explicitly.

# Persistence

- Keep database schemas simple, performant, and easy to evolve. Design tables and indexes around actual query patterns.
- Prefer application-level validation through Effect Schema over database constraints for domain rules such as enums, lengths, ranges, and formats. Avoid duplicating these rules in SQL without a concrete reason.
- Use database constraints selectively where they provide essential integrity guarantees, particularly uniqueness and referential integrity.
- Keep transaction boundaries aligned with complete business operations rather than individual store methods.

# Security and correctness

- Authenticate and authorize operations according to their access requirements. Treat public endpoints as deliberate exceptions, not accidental omissions.
- Scope data access to the appropriate user, tenant, or resource identifiers. Never rely solely on client-provided identifiers for authorization.
- Consider concurrency, retries, and horizontal scaling when designing state changes. Use transactions, database constraints, locking, or idempotency where correctness requires them.
- Don't rely on process-local state for guarantees that must hold across multiple instances.

# Observability

- Add meaningful structured logs and tracing around important operations, external integrations, and failures.
- Prefer useful context over excessive logging. Avoid exposing secrets or sensitive data, and identify records by IDs instead of personal data.
- Log static messages and attach context with `Effect.annotateLogs`, or `annotateRequestLogs` for request-wide context. Pass errors as a `Cause` to keep their message and stack.
- Log failures before mapping them to 5xx responses or swallowing them.
