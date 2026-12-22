import type { Recipe } from "../recipe"

/** How the default theme draws Collapsible. What it does is in components/base/collapsible.tsx. */
const recipe = {
  "yk-collapsible-content": "transition-[height] duration-150 ease-out",
  "yk-collapsible-content-closed": "data-ending-style:h-0 data-starting-style:h-0",
} satisfies Recipe

export default recipe
