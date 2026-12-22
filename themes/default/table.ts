import type { Recipe } from "../recipe"

/** How the default theme draws Table. What it does is in components/base/table.tsx. */
const recipe = {
  "yk-table": "caption-bottom font-sans text-body-sm text-foreground",
  "yk-table-header": "[&_tr]:border-b",
  "yk-table-body": "[&_tr:last-child]:border-0",
  "yk-table-footer": "border-t bg-muted/50 font-medium [&>tr]:last:border-b-0",
  "yk-table-row": [
    "border-b border-border hover:bg-muted/50 has-aria-expanded:bg-muted/50",
    "aria-selected:bg-muted data-[state=selected]:bg-muted",
  ],
  "yk-table-head": [
    "h-10 px-2 text-start align-middle text-label whitespace-nowrap text-muted-foreground",
    // A checkbox column hugs its box.
    "has-[[data-slot=checkbox]]:w-px has-[[data-slot=checkbox]]:pe-0",
  ],
  "yk-table-cell": "p-2 align-middle whitespace-nowrap has-[[data-slot=checkbox]]:w-px has-[[data-slot=checkbox]]:pe-0",
  "yk-table-caption": "mt-4 text-body-sm text-muted-foreground",
} satisfies Recipe

export default recipe
