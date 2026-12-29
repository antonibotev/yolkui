import type { Recipe } from "../recipe"

/** How the default theme draws Radar Chart. What it does is in components/base/radar-chart.tsx. */
const recipe = {
  "yk-radar-chart-filled": "[&_.recharts-radar-polygon_path]:[fill-opacity:0.12] dark:[&_.recharts-radar-polygon_path]:[fill-opacity:0.16]",
  "yk-radar-chart-panel": "max-w-64 transition-[left,top] duration-150",
  "yk-radar-chart-value": "fill-muted-foreground",
  "yk-radar-chart-spoke": "stroke-chart-line-hover",
} satisfies Recipe

export default recipe
