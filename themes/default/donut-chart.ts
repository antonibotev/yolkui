import type { Recipe } from "../recipe"

/** How the default theme draws Donut Chart. What it does is in components/base/donut-chart.tsx. */
const recipe = {
  "yk-donut-chart": "gap-x-10 gap-y-6 font-sans text-foreground",
  // The size for a parent that asks for one: 176 for the ring, 40, and 176 for the list.
  "yk-donut-chart-with-list": "gap-x-5 @container [contain-intrinsic-inline-size:24.5rem]",
  "yk-donut-chart-ring": "h-full min-h-44 max-w-full",
  // When the chart is narrow, first the space beside the ring goes from 40 to 20, then the ring from 176 to 160, so the list
  // stays beside it. Narrower than that, the total would touch the ring, so the list goes below and the ring is 176 again.
  "yk-donut-chart-ring-beside":
    "h-44 max-w-full @min-[22.25rem]:me-[clamp(0rem,100cqw-23.25rem,1.25rem)] @min-[22.25rem]:h-full @min-[22.25rem]:min-h-44 @min-[22.25rem]:max-w-[calc(100cqw-12.25rem-clamp(0rem,100cqw-23.25rem,1.25rem))]",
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
