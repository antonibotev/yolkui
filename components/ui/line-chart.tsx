"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import { Area, AreaChart as RechartsAreaChart, type AreaRevealShapeProps, CartesianGrid, Line, LineChart as RechartsLineChart, type LineDrawShapeProps, ReferenceLine, XAxis, YAxis } from "recharts"

import { ChartTooltip } from "@/components/ui/chart"
import { axisWidth, ChartFrame, ChartPanel, formatNumber, formatPercent, HoverLine, INDEX_LABELS_HEIGHT, IndexLabels, lineLook, onLine, PlacedArea, PlacedLine, type ReadyChartProps, type Row, rowExtent, scaleOf, shorten, toNumber, toSeries } from "@/components/ui/chart-frame"

type LineChartProps = ReadyChartProps

interface TrendProps extends ReadyChartProps {
  /** Areas over each other, stacked into a total, or stacked as shares of 100%. */
  type?: "default" | "stacked" | "percent"
  /** Fills the space under each line: Area Chart. */
  filled: boolean
}

/** What Line Chart and Area Chart share: the drawing of both. */
function Trend({
  data,
  index,
  categories,
  title,
  config,
  type = "default",
  filled,
  valueFormatter = formatNumber,
  indexFormatter,
  heading,
  showTotals = false,
  showLegend = showTotals,
  showTooltip = true,
  showGridLines = true,
  showXAxis = true,
  showYAxis = false,
  minValue,
  maxValue,
  className,
  ...props
}: TrendProps) {
  const fillId = React.useId().replace(/[^\w-]/g, "")
  const rtl = useDirection() === "rtl"
  const percent = type === "percent"
  const stacked = percent || type === "stacked"
  const series = toSeries(categories, config)
  const scale = scaleOf(data, categories, stacked, percent, minValue, maxValue)

  const formatIndex = (value: unknown) => shorten(indexFormatter ? indexFormatter(String(value)) : String(value))
  const labels = data.map((row) => formatIndex(row[index]))
  const formatTick = percent ? formatPercent : valueFormatter
  const sideWidth = showYAxis ? axisWidth(scale.ticks.map(formatTick), 7.5) : 0

  // One line at each point, on whole pixels.
  const lines = (from = 0, size = 0) => (data.length > 1 ? data.map((_, i) => Math.round(from + (i * size) / (data.length - 1)) + 0.5) : [Math.round(from + size / 2) + 0.5])

  const Chart = filled ? RechartsAreaChart : RechartsLineChart

  return (
    <ChartFrame slot={filled ? "area-chart" : "line-chart"} {...{ series, data, valueFormatter, heading, showLegend, showTotals, className }} {...props}>
      <Chart
        accessibilityLayer
        data={data}
        aria-label={title}
        stackOffset={percent ? "expand" : undefined}
        margin={{ top: 0, right: 0, bottom: showXAxis ? INDEX_LABELS_HEIGHT : 0, left: 0 }}
      >
        {filled ? (
          <defs>
            {series.map(({ name }) => (
              <linearGradient key={name} id={`${fillId}-${name}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={`var(--color-${name})`} className="[stop-opacity:0.12] dark:[stop-opacity:0.16]" />
                <stop offset="75%" stopColor={`var(--color-${name})`} className={stacked ? "[stop-opacity:0.12] dark:[stop-opacity:0.16]" : "[stop-opacity:0]"} />
              </linearGradient>
            ))}
          </defs>
        ) : null}
        {showGridLines ? <CartesianGrid horizontal={false} verticalCoordinatesGenerator={({ offset }) => lines(offset.left, offset.width)} /> : null}
        {showXAxis ? <IndexLabels labels={labels} place="on" rtl={rtl} grid={showGridLines} /> : null}
        <XAxis dataKey={(row: Row) => String(row[index])} hide reversed={rtl} />
        <YAxis
          type="number"
          domain={scale.domain}
          ticks={scale.ticks}
          interval={0}
          tickFormatter={formatTick}
          allowDataOverflow={minValue !== undefined || maxValue !== undefined}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          width={sideWidth}
          hide={!showYAxis}
          orientation={rtl ? "right" : "left"}
        />
        {scale.domain[0] < 0 && scale.domain[1] > 0 ? <ReferenceLine y={0} /> : null}
        {showTooltip ? (
          <ChartTooltip
            cursor={<HoverLine labels={showXAxis ? labels : undefined} rtl={rtl} />}
            position={{ x: 0, y: 0 }}
            isAnimationActive={false}
            content={
              <ChartPanel
                half={() => 4}
                dot={4}
                valueFormatter={valueFormatter}
                reach={(row) => {
                  if (percent) return 1
                  if (stacked) return Math.min(rowExtent(row, categories, true)[1], scale.domain[1])
                  const values = categories.map((category) => toNumber(row[category])).filter((value) => value !== undefined)
                  return Math.min(Math.max(...values), scale.domain[1])
                }}
              />
            }
          />
        ) : null}
        {series.map(({ category, name }) => {
          const look = lineLook(data, category, name, onLine)
          return filled ? (
            <Area key={name} {...look} fill={`url(#${fillId}-${name})`} fillOpacity={1} stackId={stacked ? "stack" : undefined} shape={(area: AreaRevealShapeProps) => <PlacedArea {...area} place={onLine} />} />
          ) : (
            <Line key={name} {...look} shape={(line: LineDrawShapeProps) => <PlacedLine {...line} place={onLine} />} />
          )
        })}
      </Chart>
    </ChartFrame>
  )
}

/**
 * A line chart from rows of data: how values change along a scale, such as time.
 * A missing value leaves a gap in its line. The chart takes focus, and the arrow
 * keys walk its points with the tooltip.
 *
 * For a chart this one cannot draw, compose Recharts inside ChartContainer.
 */
function LineChart(props: LineChartProps) {
  return <Trend {...props} filled={false} />
}

export { LineChart, Trend }
export type { LineChartProps, TrendProps }
