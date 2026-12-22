import type { Recipe } from "../recipe"

/** How the default theme draws Number Field. What it does is in components/base/number-field.tsx. */
const recipe = {
  "yk-number-field": "gap-2",
  "yk-number-field-input": "h-[calc(100%-2px)] w-full min-w-0 flex-1 bg-transparent text-center text-foreground",
  "yk-number-field-input-placeholder": "placeholder:text-muted-foreground",
  "yk-number-field-scrub-area-cursor": "drop-shadow-[0_1px_1px_rgb(0_0_0/0.25)]",
  "yk-number-field-scrub-area-cursor-icon": "text-foreground",
} satisfies Recipe

export default recipe
