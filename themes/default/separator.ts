import type { Recipe } from "../recipe"

/** How the default theme draws Separator. What it does is in components/base/separator.tsx. */
const recipe = {
  "yk-separator": "bg-border",
  "yk-separator-horizontal": "data-[orientation=horizontal]:h-px",
  "yk-separator-vertical": "data-[orientation=vertical]:w-px",
} satisfies Recipe

export default recipe
