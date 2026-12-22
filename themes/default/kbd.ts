import type { Recipe } from "../recipe"

/** How the default theme draws Kbd. What it does is in components/base/kbd.tsx. */
const recipe = {
  "yk-kbd": "h-5 w-fit min-w-5 items-center justify-center gap-1 rounded-sm px-1",
  "yk-kbd-surface": [
    "font-sans text-caption tracking-wider text-muted-foreground",
    "bg-foreground/5 inset-ring inset-ring-foreground/6 dark:bg-foreground/7 dark:inset-ring-foreground/8",
  ],
  "yk-kbd-icon": "[&_svg:not([class*='size-'])]:size-3 [&_svg:not([class*='size-'])]:[stroke-width:3]",
  "yk-kbd-in-context": [
    // On a Tooltip's dark fill the cap takes the tooltip's text colour.
    "in-data-[slot=tooltip-content]:bg-background/15 in-data-[slot=tooltip-content]:text-background in-data-[slot=tooltip-content]:inset-ring-background/10",
    // In a Button the cap is an outline in the label's colour: a fill would
    // lower the label's contrast on a coloured button.
    "in-data-[slot=button]:bg-transparent in-data-[slot=button]:text-current in-data-[slot=button]:inset-ring-current/30",
  ],
  "yk-kbd-group": "gap-1 font-sans text-caption text-muted-foreground",
} satisfies Recipe

export default recipe
