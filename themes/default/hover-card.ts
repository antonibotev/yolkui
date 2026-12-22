import type { Recipe } from "../recipe"

/** How the default theme draws Hover Card. What it does is in components/base/hover-card.tsx. */
const recipe = {
  "yk-hover-card-content": "w-64",
  "yk-hover-card-content-surface": [
    // The popup surface every menu has: the trigger's radius, --popover, a hairline, the popover shadow.
    "rounded-lg bg-popover p-4 font-sans text-body-sm text-popover-foreground",
    "shadow-(--popover-shadow) ring-1 ring-hairline",
    // On dark --accent barely shows on --popover; the popup points it at --muted, as every popup of ours.
    "dark:[--accent:var(--muted)]",
    // A surface with its own fill sets the avatar cutout.
    "[--avatar-cutout:var(--color-popover)]",
  ],
  "yk-hover-card-content-motion": "transition-[opacity,scale] duration-150 ease-out",
  "yk-hover-card-content-closed": "data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
} satisfies Recipe

export default recipe
