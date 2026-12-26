import type { Recipe } from "../recipe"

/** How the default theme draws Donut Chart. What it does is in components/base/donut-chart.tsx. */
const recipe = {
  "yk-donut-chart": "gap-x-10 gap-y-6 font-sans text-foreground",
  "yk-donut-chart-ring": "size-44",
  "yk-donut-chart-part": "transition-opacity duration-150",
  "yk-donut-chart-faded": "opacity-35",
  "yk-donut-chart-total": "text-h3",
  "yk-donut-chart-label": "text-caption text-muted-foreground",
  "yk-donut-chart-list": "min-w-44 text-caption",
  "yk-donut-chart-row": "gap-1.5 py-1.25 transition-opacity duration-150 [&>svg]:size-3 [&>svg]:text-muted-foreground [&>svg]:[stroke-width:3]",
  "yk-donut-chart-mark": "size-2 rounded-xs",
  "yk-donut-chart-name": "text-muted-foreground",
  "yk-donut-chart-value": "font-medium",
  "yk-donut-chart-share": "text-muted-foreground",
} satisfies Recipe

export default recipe
