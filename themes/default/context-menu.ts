import type { Recipe } from "../recipe"

/** How the default theme draws Context Menu. What it does is in components/base/context-menu.tsx. */
const recipe = {
  "yk-context-menu-popup": "min-w-40",
  "yk-context-menu-popup-surface": [
    "rounded-lg bg-popover p-1 text-popover-foreground",
    "shadow-(--popover-shadow) ring-1 ring-hairline",
    // On dark --accent (the highlight) sits half a step above --popover and barely
    // shows; the menu points it at --muted, a full step above, as Select's list.
    "dark:[--accent:var(--muted)]",
    // 16px on phones, 14px from md up, as every field and list of ours.
    "font-sans text-body md:text-body-sm",
  ],
  "yk-context-menu-popup-motion": "transition-[opacity,scale] duration-150 ease-out",
  "yk-context-menu-popup-closed": "data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
  "yk-context-menu-label": "min-h-7 items-center px-2 py-1.5 text-caption font-medium text-muted-foreground select-none data-inset:ps-8 md:data-inset:ps-7.5",
  "yk-context-menu-item": "min-h-8 w-full min-w-0 cursor-default items-center gap-2 rounded-sm px-2 py-1",
  "yk-context-menu-item-surface": [
    // The highlighted item (pointer or arrow keys) takes --accent, Button's ghost hover.
    // A submenu's row stays lit while its menu is open.
    "data-highlighted:bg-accent data-popup-open:bg-accent",
    // Leave room for an icon the row has not got, so its text lines up with the others.
    "data-inset:ps-8 md:data-inset:ps-7.5",
  ],
  "yk-context-menu-item-icon": "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] md:[&_svg:not([class*='size-'])]:size-3.5 md:[&_svg:not([class*='size-'])]:[stroke-width:2.571]",
  "yk-context-menu-item-icon-color": "[&_svg:not([class*='text-'])]:text-muted-foreground",
  "yk-context-menu-item-text": "data-[variant=destructive]:text-destructive data-[variant=destructive]:[&_svg:not([class*='text-'])]:text-destructive",
  "yk-context-menu-indicator-slot": "size-4 md:size-3.5 shrink-0 items-center justify-center text-popover-foreground",
  "yk-context-menu-checkbox-item-indicator": "[&_svg]:text-current",
  "yk-context-menu-radio-item-indicator": "size-1.5 rounded-full bg-current",
  "yk-context-menu-separator": "-mx-1 my-1 h-px shrink-0 bg-border",
  "yk-context-menu-shortcut": "ps-2 text-caption tracking-wider text-muted-foreground",
  "yk-context-menu-sub-trigger-chevron": "rtl:-scale-x-100",
} satisfies Recipe

export default recipe
