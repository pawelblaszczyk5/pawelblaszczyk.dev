---
name: add-icon
description: Add a missing Pixelarticons icon to shared SVG spritesheet and ICON_NAMES registry.
---

# Add a design-system icon

The spritesheet is `packages/design-system/src/icons-spritesheet.svg` and `ICON_NAMES` is in `packages/design-system/src/primitives/icon/internal/names.ts`. Check for a suitable existing icon before adding one.

1. Choose an icon from the [Pixelarticons collection](https://icones.js.org/collection/pixelarticons) and copy its **SVG Symbol** export.
2. Insert the complete `<symbol>` into the sprite's existing `<defs>`. Preserve the canonical `pixelarticons-*` ID, SVG attributes, geometry, and license attribution exactly as exported. Whitespace formatting is allowed.
3. Add the exact symbol ID to `ICON_NAMES`, following the existing ordering. Keep one entry per symbol; the `IconName` type derives from this list.
4. Run the repository checks and confirm the icon renders where you use it.
