import type { Recipe } from "../recipe"

/** How the default theme draws Chart. What it does is in components/base/chart.tsx. */
const recipe = {
  "yk-chart": "font-sans text-caption text-foreground",
  "yk-chart-axis": "[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-axis-tick-value[fill='#666']]:fill-muted-foreground! [&_.recharts-polar-angle-axis-tick-value]:fill-muted-foreground [&_.recharts-polar-radius-axis-tick-value]:fill-muted-foreground",
  "yk-chart-grid": "[&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border",
  "yk-chart-cursor": "[&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted [&_.recharts-radial-bar-background-sector]:fill-muted",
  "yk-chart-focus": "[&_.recharts-surface:focus-visible]:rounded-sm",
  "yk-chart-tooltip": "min-w-32 gap-2.5 rounded-lg bg-popover p-3 font-sans text-caption text-popover-foreground",
  "yk-chart-tooltip-edge": "shadow-(--popover-shadow) ring-1 ring-hairline",
  "yk-chart-tooltip-label": "font-medium",
  "yk-chart-tooltip-rows": "gap-2.5",
  "yk-chart-tooltip-row": "gap-2 [&>svg]:size-3 [&>svg]:text-muted-foreground [&>svg]:[stroke-width:3]",
  "yk-chart-tooltip-mark": "rounded-xs border-(--color-border) bg-(--color-bg)",
  "yk-chart-tooltip-mark-dot": "size-2",
  "yk-chart-tooltip-mark-line": "w-1",
  "yk-chart-tooltip-mark-dashed": "w-0 border-[1.5px] border-dashed bg-transparent",
  "yk-chart-tooltip-text": "gap-4 leading-none",
  "yk-chart-tooltip-name": "text-muted-foreground",
  "yk-chart-tooltip-value": "font-medium",
  "yk-chart-legend": "gap-x-4 gap-y-1",
  "yk-chart-legend-item": "gap-1.5 [&>svg]:size-3 [&>svg]:text-muted-foreground [&>svg]:[stroke-width:3]",
  "yk-chart-legend-mark": "size-2 rounded-xs",
} satisfies Recipe

export default recipe
