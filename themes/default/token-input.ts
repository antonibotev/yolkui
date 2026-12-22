import type { Recipe } from "../recipe"

/** How the default theme draws Token Input. What it does is in components/base/token-input.tsx. */
const recipe = {
  "yk-token-input-surface-xs": "min-h-7 gap-1 px-1 py-1",
  "yk-token-input-surface-sm": "min-h-8 gap-1 px-1.5 py-1.5",
  "yk-token-input-surface-default": "min-h-9 gap-1.25 px-1.5 py-1.5",
  "yk-token-input-surface-lg": "min-h-10 gap-1.25 px-2 py-2",
  "yk-token-input-token": "h-6 max-w-full min-w-0 items-stretch overflow-hidden rounded-sm bg-secondary text-caption font-medium text-secondary-foreground",
  "yk-token-input-token-after": "after:rounded-[inherit] after:inset-ring after:inset-ring-secondary-foreground/7 dark:after:inset-ring-secondary-foreground/10",
  "yk-token-input-token-small": "h-5",
  "yk-token-input-token-text": "px-2",
  "yk-token-input-token-text-small": "px-1.5",
  "yk-token-input-remove": "w-[calc(--spacing(6)+1px)] shrink-0 cursor-pointer items-center justify-center border-s border-secondary-foreground/7 text-muted-foreground",
  "yk-token-input-remove-surface": "dark:border-secondary-foreground/10",
  "yk-token-input-remove-hover": "hover:bg-secondary-hover hover:text-foreground active:bg-secondary-active",
  "yk-token-input-remove-size": "w-[calc(--spacing(5)+1px)]",
  "yk-token-input-remove-icon": "size-3",
  "yk-token-input": "h-6 min-w-20 flex-1 bg-transparent px-1",
  "yk-token-input-placeholder": "placeholder:text-muted-foreground",
  "yk-token-input-size": "h-5",
} satisfies Recipe

export default recipe
