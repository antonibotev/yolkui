import type { Recipe } from "../recipe"

/** How the default theme draws Dialog. What it does is in components/base/dialog.tsx. */
const recipe = {
  "yk-dialog-overlay": "bg-black/20 dark:bg-black/70",
  "yk-dialog-overlay-motion": "transition-opacity duration-150 ease-out data-starting-style:opacity-0 data-ending-style:opacity-0",
  "yk-dialog-popup": "w-[calc(100%-2rem)] flex-col gap-4 sm:max-w-md",
  "yk-dialog-popup-surface": [
    // 16, a step rounder than Card's 12, and Dropdown Menu's surface: --popover, a hairline, a shadow.
    "rounded-2xl bg-popover p-6 font-sans text-body-sm text-popover-foreground",
    "shadow-(--dialog-shadow) ring-1 ring-hairline",
    // A surface with its own fill sets the avatar cutout (Card's rule).
    "[--avatar-cutout:var(--color-popover)]",
  ],
  "yk-dialog-popup-behind": "scale-[calc(1-0.1*var(--nested-dialogs,0))]",
  "yk-dialog-popup-motion": "transition-[opacity,scale,translate,filter] duration-150 ease-out",
  "yk-dialog-popup-closed": "data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
  "yk-dialog-popup-nested": "data-nested-dialog-open:brightness-95 dark:data-nested-dialog-open:brightness-75",
  "yk-dialog-close-anchor": "-mb-4",
  "yk-dialog-viewport-space": "p-4",
  "yk-dialog-header": "gap-1",
  "yk-dialog-header-space": "in-data-close-button:pe-8",
  "yk-dialog-footer": "gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:gap-4",
  "yk-dialog-title": "text-h6 font-semibold text-popover-foreground",
  "yk-dialog-description": "text-body-sm text-muted-foreground [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground",
} satisfies Recipe

export default recipe
