import type { Recipe } from "../recipe"

/** How the default theme draws Kbd. What it does is in components/base/kbd.tsx. */
const recipe = {
  "yk-kbd": "h-5 w-fit items-center justify-center gap-1",
  // As tall as the cap, so a row keeps its height with either look.
  "yk-kbd-plain": "font-sans text-caption font-normal tracking-wider text-muted-foreground",
  "yk-kbd-plain-in-context": "in-data-[slot=tooltip-content]:text-background in-data-[slot=button]:text-current",
  "yk-kbd-surface": [
    "min-w-5 rounded-sm px-1",
    "font-sans text-caption tracking-wider text-muted-foreground",
    "bg-foreground/5 inset-ring inset-ring-foreground/6 dark:bg-foreground/7 dark:inset-ring-foreground/8",
  ],
  "yk-kbd-icon": "[&_svg:not([class*='size-'])]:size-3 [&_svg:not([class*='size-'])]:[stroke-width:3]",
  "yk-kbd-in-context": [
    // On a Tooltip's dark fill the cap takes the tooltip's text colour.
    "in-data-[slot=tooltip-content]:bg-background/15 in-data-[slot=tooltip-content]:text-background in-data-[slot=tooltip-content]:inset-ring-background/10",
    // Said again for dark: the cap's own dark fill would win over the line above.
    "dark:in-data-[slot=tooltip-content]:bg-background/15 dark:in-data-[slot=tooltip-content]:inset-ring-background/10",
    // A Button changes its fill under the pointer, so there the key is plain text in the
    // label's colour: no fill, edge or padding.
    "in-data-[slot=button]:min-w-0 in-data-[slot=button]:bg-transparent in-data-[slot=button]:px-0 in-data-[slot=button]:text-current in-data-[slot=button]:inset-ring-0",
    "dark:in-data-[slot=button]:bg-transparent",
  ],
  "yk-kbd-group": "gap-1 font-sans text-caption text-muted-foreground",
} satisfies Recipe

export default recipe
