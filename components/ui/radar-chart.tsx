"use client"

import * as React from "react"
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart as RechartsRadarChart } from "recharts"

import { ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { ChartFrame, formatNumber, lineLook, longest, type ReadyChartProps, type Row, shorten, toNumber, toSeries, valueScale } from "@/components/ui/chart-frame"
import { cn } from "@/lib/utils"

interface RadarChartProps extends Omit<ReadyChartProps, "showXAxis" | "showYAxis" | "minValue" | "showTotals"> {
  /** Fills each shape with a pale tint of its line. Without it, the shapes are lines only. */
  filled?: boolean
  /** Writes the scale beside the rings. */
  showValues?: boolean
}

type Polar = { cx?: number; cy?: number; angle?: number; outerRadius?: number }

/** A line from the center to the name under the pointer. */
function Spoke({ points }: { points?: { x: number; y: number }[] }) {
  if (!points || points.length < 2) return null
  const [from, to] = points
  return <line data-slot="chart-hover-line" x1={from.x} y1={from.y} x2={to.x} y2={to.y} className="stroke-chart-line-hover" />
}

/** A value on its ring, left of the top spoke. The center is always 0, so it goes without. */
function Value({ x = 0, y = 0, payload, end, format }: { x?: number; y?: number; payload?: { value: number }; end: number; format: (value: number) => string }) {
  if (!payload?.value || payload.value > end) return null
  return (
    <text x={x - 6} y={y + 12} textAnchor="end" className="fill-muted-foreground">
      {format(payload.value)}
    </text>
  )
}

type PanelProps = React.ComponentProps<typeof ChartTooltipContent> & {
  coordinate?: Polar
  /** How far out the marks of a row reach, from 0 to 1. */
  reach: (row: Row) => number
  valueFormatter: (value: number) => string
}

/** The tooltip, 16px past the edge of the outermost dot and away from the center, so it leaves the shape in view. */
function Panel({ coordinate, reach, valueFormatter, ...props }: PanelProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const row = props.payload?.[0]?.payload as Row | undefined
  const { cx = 0, cy = 0, angle = 0, outerRadius = 0 } = coordinate ?? {}
  const far = row ? reach(row) * outerRadius : 0
  const across = Math.cos((angle * Math.PI) / 180)
  const down = -Math.sin((angle * Math.PI) / 180)
  const x = cx + far * across
  const y = cy + far * down

  React.useLayoutEffect(() => {
    const box = ref.current
    const chart = box?.closest<HTMLElement>("[data-slot=chart]")
    if (!box || !chart) return
    const { offsetWidth: width, offsetHeight: height } = box
    const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(value, high))
    // Above the top name or under the bottom one, or beside it when there is no room.
    const fits = down > 0 ? y + 20 + height <= chart.offsetHeight : y - 20 - height >= -chart.offsetTop
    const side = Math.abs(across) > 0.3 || !fits
    const start = side ? (across > -0.3 ? x + 20 : x - 20 - width) : x - width / 2
    const top = side ? y - height / 2 : down > 0 ? y + 20 : y - 20 - height
    box.style.left = `${clamp(start, 0, Math.max(0, chart.offsetWidth - width))}px`
    box.style.top = `${clamp(top, -chart.offsetTop, Math.max(0, chart.offsetHeight - height))}px`
  })

  if (!props.active || !row) return null
  return (
    <div ref={ref} data-slot="chart-panel" className="absolute w-max max-w-64 transition-[left,top] duration-150 motion-reduce:transition-none">
      <ChartTooltipContent {...props} payload={props.payload?.map((item) => ({ ...item, value: typeof item.value === "number" ? valueFormatter(item.value) : item.value }))} />
    </div>
  )
}

/**
 * A radar chart from rows of data: a few things compared over the same scores. Each
 * row is one score with a corner of its own, and each category is one shape.
 *
 * It reads best with five to eight scores on one scale, and three shapes or fewer.
 */
function RadarChart({
  data,
  index,
  categories,
  title,
  config,
  filled = true,
  valueFormatter = formatNumber,
  indexFormatter,
  heading,
  showLegend = false,
  showTooltip = true,
  showGridLines = true,
  showValues = false,
  maxValue,
  className,
  ...props
}: RadarChartProps) {
  const series = toSeries(categories, config)
  const highest = Math.max(0, ...data.flatMap((row) => categories.map((category) => toNumber(row[category]) ?? 0)))
  const scale = valueScale(0, highest, 0, maxValue)
  const end = scale.domain[1]
  const formatIndex = (value: unknown) => shorten(indexFormatter ? indexFormatter(String(value)) : String(value))
  // Room for the names at the sides, at 12px. A long one takes no more than this from the shape.
  const side = Math.min(96, Math.ceil(longest(data.map((row) => formatIndex(row[index]))) * 6.5 + 12))

  return (
    <ChartFrame slot="radar-chart" {...{ series, data, valueFormatter, heading, showLegend }} showTotals={false} className={cn(filled && "[&_.recharts-radar-polygon_path]:[fill-opacity:0.12] dark:[&_.recharts-radar-polygon_path]:[fill-opacity:0.16]", className)} {...props}>
      <RechartsRadarChart accessibilityLayer data={data} aria-label={title} outerRadius="100%" margin={{ top: 24, right: side, bottom: 24, left: side }}>
        {showGridLines ? <PolarGrid /> : null}
        <PolarAngleAxis dataKey={(row: Row) => String(row[index])} tickFormatter={formatIndex} tickLine={false} axisLine={false} />
        <PolarRadiusAxis angle={90} domain={scale.domain} ticks={scale.ticks} tick={showValues ? <Value format={valueFormatter} end={end} /> : false} axisLine={false} tickLine={false} />
        {showTooltip ? (
          <ChartTooltip
            cursor={<Spoke />}
            position={{ x: 0, y: 0 }}
            isAnimationActive={false}
            content={<Panel valueFormatter={valueFormatter} reach={(row) => Math.min(1, Math.max(0, ...categories.map((category) => toNumber(row[category]) ?? 0)) / end)} />}
          />
        ) : null}
        {series.map(({ category, name }) => {
          const { stroke, strokeWidth, strokeLinejoin, activeDot, dataKey } = lineLook(data, category, name)
          return <Radar key={name} {...{ name, stroke, strokeWidth, strokeLinejoin, activeDot, dataKey }} fill={filled ? stroke : "none"} isAnimationActive={false} />
        })}
      </RechartsRadarChart>
    </ChartFrame>
  )
}

export { RadarChart }
export type { RadarChartProps }
