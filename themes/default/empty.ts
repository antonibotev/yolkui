import type { Recipe } from "../recipe"

/** How the default theme draws Empty. What it does is in components/base/empty.tsx. */
const recipe = {
  "yk-empty": "gap-4 rounded-xl border-dashed p-6",
  "yk-empty-text": "font-sans text-body-sm text-balance text-foreground",
  "yk-empty-header": "max-w-sm flex-col items-center gap-2",
  "yk-empty-icon": "mb-2",
  "yk-empty-icon-surface": [
    "size-10 rounded-lg bg-secondary text-secondary-foreground",
    "inset-ring inset-ring-secondary-foreground/7 dark:inset-ring-secondary-foreground/10",
    "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25]",
  ],
  "yk-empty-title": "text-h6 font-semibold",
  "yk-empty-description": "text-body-sm text-pretty text-muted-foreground",
  "yk-empty-description-link": "[&_a]:rounded-xs [&_a]:underline [&_a]:underline-offset-4",
  "yk-empty-description-hover": "[&_a:hover]:text-foreground",
  "yk-empty-content": "max-w-sm min-w-0 flex-col items-center gap-3 text-body-sm text-balance",
} satisfies Recipe

export default recipe
