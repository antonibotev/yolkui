"use client"

import { Trend, type TrendProps } from "@/components/ui/line-chart"

type AreaChartProps = Omit<TrendProps, "filled">

/**
 * An area chart from rows of data: a line chart with the space under each line
 * filled, or the areas stacked into a total or into shares of 100%.
 */
function AreaChart(props: AreaChartProps) {
  return <Trend {...props} filled />
}

export { AreaChart }
export type { AreaChartProps }
