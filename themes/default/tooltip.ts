import type { Recipe } from "../recipe"

/** How the default theme draws Tooltip. What it does is in components/base/tooltip.tsx. */
const recipe = {
  "yk-tooltip-content": "max-w-[min(var(--container-xs),var(--available-width))] rounded-md bg-foreground px-2.5 py-1.5 text-caption text-pretty text-background",
  "yk-tooltip-content-motion": "transition-[opacity,scale] duration-150 ease-out",
  "yk-tooltip-content-closed": [
    "data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
    // Moving between grouped tooltips, or opened by focus: no fade.
    "data-instant:duration-0",
  ],
  // The 20px cap sits in the 16px line, so a tooltip with keys is as tall as one without.
  "yk-tooltip-shortcut": "ms-2 -my-0.5 align-top",
} satisfies Recipe

export default recipe
