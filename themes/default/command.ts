import type { Recipe } from "../recipe"

/** How the default theme draws Command. What it does is in components/base/command.tsx. */
const recipe = {
  "yk-command": "rounded-lg bg-popover font-sans text-body-sm text-popover-foreground",
  "yk-command-dialog": "gap-0 overflow-hidden p-0 sm:max-w-lg",
  "yk-command-input-wrapper": "h-10 shrink-0 items-center gap-2 border-b border-border px-3 text-muted-foreground",
  "yk-command-input": "bg-transparent text-body text-popover-foreground",
  "yk-command-input-text": "placeholder:text-muted-foreground md:text-body-sm",
  "yk-command-list": "max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto overscroll-contain p-1",
  "yk-command-empty": "py-6 text-center text-body-sm text-muted-foreground",
  "yk-command-group-heading": "h-7 items-center px-2 text-caption font-medium text-muted-foreground",
  "yk-command-separator": "-mx-1 my-1 h-px shrink-0 bg-border",
  "yk-command-item": "min-h-8 w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5",
  "yk-command-item-highlighted": "data-highlighted:bg-accent data-highlighted:text-accent-foreground dark:data-highlighted:bg-muted",
  "yk-command-item-icon": "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] [&_svg:not([class*='text-'])]:text-muted-foreground",
  "yk-command-item-indicator": "size-4 text-foreground!",
  "yk-command-shortcut": "ps-2 text-caption tracking-wider text-muted-foreground [unicode-bidi:plaintext]",
} satisfies Recipe

export default recipe
