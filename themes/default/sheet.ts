import type { Recipe } from "../recipe"

/** How the default theme draws Sheet. What it does is in components/base/sheet.tsx. */
const recipe = {
  "yk-sheet-content": "bg-popover font-sans text-body-sm text-popover-foreground shadow-(--dialog-shadow) ring-1 ring-hairline",
  "yk-sheet-content-cutout": "[--avatar-cutout:var(--color-popover)]",
  "yk-sheet-content-motion": "transition-[opacity,translate] duration-200 ease-out",
  "yk-sheet-content-closed": "data-starting-style:opacity-0 data-ending-style:opacity-0",
  "yk-sheet-content-right": "data-[side=right]:w-3/4 data-[side=right]:rounded-l-2xl data-[side=right]:sm:max-w-sm",
  "yk-sheet-content-right-closed": "data-[side=right]:data-starting-style:translate-x-10 data-[side=right]:data-ending-style:translate-x-10",
  "yk-sheet-content-left": "data-[side=left]:w-3/4 data-[side=left]:rounded-r-2xl data-[side=left]:sm:max-w-sm",
  "yk-sheet-content-left-closed": "data-[side=left]:data-starting-style:-translate-x-10 data-[side=left]:data-ending-style:-translate-x-10",
  "yk-sheet-content-top": "data-[side=top]:rounded-b-2xl",
  "yk-sheet-content-top-closed": "data-[side=top]:data-starting-style:-translate-y-10 data-[side=top]:data-ending-style:-translate-y-10",
  "yk-sheet-content-bottom": "data-[side=bottom]:rounded-t-2xl",
  "yk-sheet-content-bottom-closed": "data-[side=bottom]:data-starting-style:translate-y-10 data-[side=bottom]:data-ending-style:translate-y-10",
  "yk-sheet-header": "gap-1 p-4 group-data-close-button/sheet:pe-12",
  "yk-sheet-footer": "gap-2 p-4",
} satisfies Recipe

export default recipe
