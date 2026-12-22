import type { Recipe } from "../recipe"

/** How the default theme draws Drawer. What it does is in components/base/drawer.tsx. */
const recipe = {
  "yk-drawer-overlay": "min-h-dvh bg-black/20 select-none dark:bg-black/70",
  "yk-drawer-overlay-motion": "transition-opacity duration-450 ease-[cubic-bezier(0.32,0.72,0,1)]",
  "yk-drawer-overlay-closed": "data-starting-style:opacity-0 data-ending-style:pointer-events-none data-ending-style:opacity-0",
  "yk-drawer-swipe-handle": "after:rounded-full after:bg-foreground/20",
  "yk-drawer-swipe-handle-y": "group-data-[swipe-axis=y]/drawer-popup:h-3 group-data-[swipe-axis=y]/drawer-popup:w-full group-data-[swipe-axis=y]/drawer-popup:justify-center group-data-[swipe-axis=y]/drawer-popup:after:h-1 group-data-[swipe-axis=y]/drawer-popup:after:w-10",
  "yk-drawer-swipe-handle-x": "group-data-[swipe-axis=x]/drawer-popup:w-3 group-data-[swipe-axis=x]/drawer-popup:items-center group-data-[swipe-axis=x]/drawer-popup:after:h-10 group-data-[swipe-axis=x]/drawer-popup:after:w-1",
  "yk-drawer-swipe-handle-motion": "transition-opacity duration-200",
  "yk-drawer-popup": "m-(--drawer-inset,0px)",
  "yk-drawer-popup-surface": "bg-popover font-sans text-body-sm text-popover-foreground shadow-(--dialog-shadow) ring-1 ring-hairline",
  "yk-drawer-popup-cutout": "[--avatar-cutout:var(--color-popover)]",
  "yk-drawer-popup-motion": "transition-[transform,height,opacity,filter] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)]",
  "yk-drawer-popup-nested": "data-nested-drawer-open:brightness-95 dark:data-nested-drawer-open:brightness-75",
  "yk-drawer-popup-after": "after:bg-(--drawer-bleed-background,var(--color-popover))",
  "yk-drawer-popup-bottom": "data-[swipe-direction=down]:rounded-t-2xl",
  "yk-drawer-popup-top": "data-[swipe-direction=up]:rounded-b-2xl",
  "yk-drawer-popup-left": "data-[swipe-direction=left]:rounded-r-2xl",
  "yk-drawer-popup-right": "data-[swipe-direction=right]:rounded-l-2xl",
  "yk-drawer-content": "rounded-[inherit]",
  "yk-drawer-content-motion": "transition-opacity duration-300 ease-[cubic-bezier(0.45,1.005,0,1.005)]",
  "yk-drawer-header": "gap-1 p-4 pb-0",
  "yk-drawer-footer": "gap-2 p-4",
  "yk-drawer-title": "text-h6 font-semibold text-popover-foreground",
  "yk-drawer-description": "text-body-sm text-balance text-muted-foreground [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground",
} satisfies Recipe

export default recipe
