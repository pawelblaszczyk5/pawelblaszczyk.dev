---
name: design
description: Use when creating or modifying designs in Paper, or translating them into real UI implementations.
---

# Paper

Paper is used for designing UI and is accessible via MCP. Follow its own instructions and guidelines.

- Use shared theme tokens.
- Pages prefixed with `00` contain foundations such as colors and spacing. Pages prefixed with `99` contain experiments, backups, and discarded approaches; don't use these as design references.
- Preserve existing comment threads when modifying designs.

# Design principles

- Ground designs in the product's subject, audience, purpose, and brand. Explore relevant references and inspiration rather than relying on familiar UI patterns.
- Aim for distinctive, tasteful designs that feel intentionally crafted, not AI-generated or assembled from templates. Make deliberate choices about typography, composition, color, imagery, and visual hierarchy.
- Be critical of common AI design defaults: excessive rounded cards, decorative gradients and glows, generic hero layouts, unnecessary eyebrow labels, arbitrary numbered sections, accenting individual headline words, and gratuitous animations. These aren't forbidden, but should serve a clear purpose rather than appear by default.
- Favor restraint and coherence over decoration. Establish a strong visual direction, let a few meaningful elements carry its identity, and keep supporting elements disciplined.
- Treat content as part of the design. Use realistic, context-specific copy with clear language and meaningful labels.
- Critique the actual visual result, not just the implementation. Question whether it looks generic, whether its visual decisions genuinely reflect the product, and what could be simplified or improved. Iterate rather than accepting the first polished result.

# Working on designs

- When creating new UI or substantially redesigning existing UI, explore multiple genuinely distinct visual directions before committing to one. Experiment with composition, typography, imagery, and overall character, not just colors or minor details. Evaluate directions against the product, audience, and brief before refining the strongest approach.
- Establish the overall shape and feel before polishing details. Use references and inspiration as if preparing a moodboard, without necessarily creating one.
- When creating a new page, mark the file with a `(WIP)` suffix and iterate on it. Agree on the desktop version before proceeding to tablet/mobile, treating each with the same care.
- For substantial changes to existing pages, work on duplicated artboards to preserve before/after comparisons. Only move previous versions to experiments when explicitly requested.

# Translating designs

- Treat Paper designs as mockups expressing design intent, not rigid specifications. Translate them into production-ready UI using established patterns and the design system.
- Preserve the intended visual identity and experience rather than simplifying the implementation into generic UI.
- Actively identify inconsistencies, missing states, usability issues, accessibility concerns, and opportunities for improvement.
- Inform the user about meaningful issues and proposed deviations rather than silently changing the design. Discuss substantial changes before implementing them, but handle minor implementation decisions independently.
- Review the implemented UI against the original design and communicate significant differences.

Follow the `ui` skill for implementation conventions.
