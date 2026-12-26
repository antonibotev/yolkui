import type { Recipe } from "../recipe"

/** How the default theme draws Bar List. What it does is in components/base/bar-list.tsx. */
const recipe = {
  "yk-bar-list": "gap-x-4 gap-y-1 font-sans text-body-sm text-foreground",
  "yk-bar-list-item": "h-8",
  "yk-bar-list-bar": "rounded-xs bg-current opacity-12 group-has-[a:hover]/item:opacity-20 dark:opacity-16 dark:group-has-[a:hover]/item:opacity-26",
  "yk-bar-list-name": "px-2.5",
  "yk-bar-list-link": "after:rounded-xs",
  "yk-bar-list-value": "font-medium",
} satisfies Recipe

export default recipe
