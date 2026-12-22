import type { Recipe } from "../recipe"

/** How the default theme draws Popover. What it does is in components/base/popover.tsx. */
const recipe = {
  "yk-popover-popup": "w-72 max-w-(--available-width) max-h-(--available-height) flex-col gap-4",
  "yk-popover-popup-surface": [
    // The trigger's radius (8), Card's 16 inside (B), the popup surface every menu has.
    "rounded-lg bg-popover p-4 font-sans text-body-sm text-popover-foreground",
    "shadow-(--popover-shadow) ring-1 ring-hairline",
    // On dark --accent (the hover fill of a ghost Button, today in a Calendar) sits half
    // a step above --popover and barely shows; the popup points it at --muted, a full
    // step above, as every popup of ours (Select, the menus).
    "dark:[--accent:var(--muted)]",
    // A surface with its own fill sets the avatar cutout (Card's rule).
    "[--avatar-cutout:var(--color-popover)]",
  ],
  "yk-popover-popup-motion": "transition-[opacity,scale] duration-150 ease-out",
  "yk-popover-popup-closed": "data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
  "yk-popover-header": "gap-1",
  "yk-popover-title": "text-body-sm font-semibold text-popover-foreground",
  "yk-popover-description": "text-body-sm text-muted-foreground [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground",
} satisfies Recipe

export default recipe
