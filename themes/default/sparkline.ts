import type { Recipe } from "../recipe"

/** How the default theme draws Sparkline. What it does is in components/base/sparkline.tsx. */
const recipe = {
  "yk-sparkline": "h-8 w-28",
  "yk-sparkline-bars": "gap-0.5",
  "yk-sparkline-bar": "rounded-[1px] bg-current",
  "yk-sparkline-line": "stroke-2",
  "yk-sparkline-fill": "[stop-opacity:0.12] dark:[stop-opacity:0.2]",
  "yk-sparkline-dot": "stroke-4",
} satisfies Recipe

export default recipe
