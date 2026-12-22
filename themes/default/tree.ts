import type { Recipe } from "../recipe"

/** How the default theme draws Tree. What it does is in components/base/tree.tsx. */
const recipe = {
  "yk-tree": "gap-0.5 font-sans text-body-sm text-foreground",
  "yk-tree-item": "gap-0.5",
  "yk-tree-item-label": "h-8 min-w-0 cursor-default items-center gap-2 rounded-sm ps-[calc((var(--tree-level)-1)*1rem+0.5rem)] pe-2 text-start text-foreground no-underline",
  "yk-tree-item-label-space": "[[data-slot=tree-item]:not(:has(>[data-slot=tree-group]))>&]:ps-[calc((var(--tree-level)-1)*1rem+0.5rem+1.375rem)]",
  "yk-tree-item-label-surface": "not-data-disabled:hover:bg-accent data-selected:bg-accent data-selected:font-medium data-current:bg-accent data-current:font-medium",
  "yk-tree-item-label-icon": "[&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]",
  "yk-tree-item-indicator": "size-3.5 shrink-0 items-center justify-center text-muted-foreground data-expanded:[&>svg]:rotate-90 rtl:[&>svg]:-scale-x-100",
  "yk-tree-group": "gap-0.5",
} satisfies Recipe

export default recipe
