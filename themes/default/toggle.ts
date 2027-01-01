import type { Recipe } from "../recipe"

/** How the default theme draws Toggle. What it does is in components/base/toggle.tsx. */
const recipe = {
  "yk-toggle": "font-sans text-label",
  "yk-toggle-motion": "transition-[color,background-color,border-color,text-decoration-color,fill,stroke] duration-150",
  "yk-toggle-icon": "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25]",
  "yk-toggle-surface": [
    // Off rests at --muted-foreground, so on (full-strength text on a fill) reads
    // as a change of state in the text too, not only in the fill.
    "text-muted-foreground data-pressed:text-foreground",
    // Hover only while off: on keeps its fill, so a hovered toggle never looks
    // pressed and a pressed one never looks merely hovered. Pressing an on toggle
    // darkens it a step (each variant below). Guarded with
    // not-aria-disabled: an inactive toggle keeps pointer events (for a tooltip).
    "not-aria-disabled:not-data-pressed:hover:bg-accent not-aria-disabled:not-data-pressed:hover:text-foreground",
    "not-aria-disabled:not-data-pressed:active:bg-accent-active not-aria-disabled:not-data-pressed:active:text-foreground",
    "focus-visible:text-foreground",
  ],
  "yk-toggle-disabled": "aria-disabled:text-foreground",
  "yk-toggle-variant-default": "bg-transparent data-pressed:bg-secondary-active not-aria-disabled:data-pressed:active:bg-toggle-active",
  "yk-toggle-variant-outline": [
    "border border-outline-border bg-outline-fill data-pressed:bg-secondary-hover",
    "not-aria-disabled:not-data-pressed:active:bg-outline-fill-active not-aria-disabled:data-pressed:active:bg-secondary-active",
  ],
  "yk-toggle-variant-ghost": "bg-transparent not-aria-disabled:hover:bg-accent not-aria-disabled:active:bg-accent-active",
  "yk-toggle-fill-true": "data-pressed:[&_svg]:fill-current",
  "yk-toggle-size-xs": [
    "h-7 gap-1 px-2.5 text-label-sm [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]",
    "has-[>svg:first-child:not(:only-child)]:ps-2 has-[>svg:last-child:not(:only-child)]:pe-2 has-[>svg:only-child]:w-7 has-[>svg:only-child]:px-0",
  ],
  "yk-toggle-size-sm": [
    "h-8 gap-1 px-3 [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]",
    "has-[>svg:first-child:not(:only-child)]:ps-2 has-[>svg:last-child:not(:only-child)]:pe-2 has-[>svg:only-child]:w-8 has-[>svg:only-child]:px-0",
  ],
  "yk-toggle-size-default": [
    "h-9 gap-2 px-4",
    "has-[>svg:first-child:not(:only-child)]:ps-3 has-[>svg:last-child:not(:only-child)]:pe-3 has-[>svg:only-child]:w-9 has-[>svg:only-child]:px-0",
  ],
  "yk-toggle-size-lg": [
    "h-10 gap-2.5 px-6",
    "has-[>svg:first-child:not(:only-child)]:ps-4 has-[>svg:last-child:not(:only-child)]:pe-4 has-[>svg:only-child]:w-10 has-[>svg:only-child]:px-0",
  ],
  "yk-toggle-shape-default": "rounded-lg",
  "yk-toggle-shape-pill": "rounded-full",
} satisfies Recipe

export default recipe
