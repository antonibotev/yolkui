import type { Recipe } from "../recipe"

/** How the default theme draws what the ready charts share. What it does is in components/base/chart-frame.tsx. */
const recipe = {
  "yk-chart-panel": "max-w-64 transition-[left,top] duration-150",
  "yk-chart-line-dark": "stroke-chart-line",
  "yk-chart-names": "text-caption",
  "yk-chart-line": "stroke-border",
  "yk-chart-name": "fill-muted-foreground",
  "yk-chart-line-hover": "stroke-chart-line-hover",
  "yk-chart-frame": "h-76 gap-6 font-sans text-foreground",
  "yk-chart-top": "gap-x-6 gap-y-3",
  "yk-chart-key": "gap-x-5 gap-y-1 text-caption",
  "yk-chart-key-item": "gap-1.5 [&>svg]:size-3 [&>svg]:text-muted-foreground [&>svg]:[stroke-width:3]",
  "yk-chart-key-mark": "size-2 rounded-xs",
  "yk-chart-key-label": "text-muted-foreground",
  "yk-chart-key-total": "font-medium",
} satisfies Recipe

export default recipe
