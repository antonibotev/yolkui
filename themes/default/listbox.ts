import type { Recipe } from "../recipe"

/** How the default theme draws Listbox. What it does is in components/base/listbox.tsx. */
const recipe = {
  "yk-listbox": "gap-0.5 overflow-y-auto rounded-lg bg-card p-1 font-sans text-body-sm text-card-foreground",
  "yk-listbox-surface": "ring-1 ring-hairline",
  "yk-listbox-item": "min-h-8 cursor-default items-center gap-2 rounded-sm px-2 py-1.5",
  "yk-listbox-item-surface": "not-aria-disabled:hover:bg-accent data-selected:bg-accent dark:not-aria-disabled:hover:bg-muted dark:data-selected:bg-muted",
  "yk-listbox-item-icon": "[&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]",
  "yk-listbox-item-indicator": "size-3.5",
  "yk-listbox-group": "gap-0.5",
  "yk-listbox-group-label": "px-2 py-1.5 text-caption font-medium text-muted-foreground",
  "yk-listbox-separator": "-mx-1 my-0.5 h-px shrink-0 bg-border",
} satisfies Recipe

export default recipe
