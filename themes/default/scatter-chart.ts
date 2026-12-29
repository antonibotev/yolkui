import type { Recipe } from "../recipe"

/** How the default theme draws Scatter Chart. What it does is in components/base/scatter-chart.tsx. */
const recipe = {
  "yk-scatter-chart-dot": "transition-opacity duration-150",
  "yk-scatter-chart-cross": "stroke-chart-line-hover",
  "yk-scatter-chart-faded": "opacity-35",
  "yk-scatter-chart-group": "gap-2 leading-none font-normal text-muted-foreground",
  "yk-scatter-chart-group-under": "mt-2.5",
  "yk-scatter-chart-mark": "size-2 rounded-xs",
} satisfies Recipe

export default recipe
