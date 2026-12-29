"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import { Bar, BarChart as RechartsBarChart, CartesianGrid, ComposedChart, DefaultZIndexes, Line, type LineDrawShapeProps, Rectangle, ReferenceLine, useActiveTooltipDataPoints, useIsTooltipActive, usePlotArea, XAxis, YAxis, ZIndexLayer } from "recharts"

import { ChartTooltip } from "@/components/ui/chart"
import { axisWidth, ChartFrame, ChartPanel, formatNumber, formatPercent, INDEX_LABELS_HEIGHT, IndexLabels, lineLook, longest, type Place, PlacedLine, type ReadyChartProps, type Row, reachOf, scaleOf, shorten, toNumber, toSeries } from "@/components/ui/chart-frame"
import { cn } from "@/lib/utils"

interface BarChartProps extends ReadyChartProps {
  /** The keys in each row to draw as lines over the bars: a target, last year. They share the scale of the bars, so they must be in the same unit. Not for "percent" or bars that run across. */
  lines?: string[]
  /** Bars side by side, stacked into a total, or stacked as shares of 100%. */
  type?: "default" | "stacked" | "percent"
  /** "vertical" lists the groups down the side, with bars that run across. */
  layout?: "horizontal" | "vertical"
}

// The space on each side of a group, as a share of its column. The bars get the rest.
const SIDE = 0.21

/** The lines between the groups, on whole pixels. */
const edgesOf = (from: number, size: number, count: number) => Array.from({ length: count + 1 }, (_, i) => Math.min(Math.round(from + (i * size) / count) + 0.5, from + size - 0.5))

/**
 * The middle of the group at a place in the plot. A line takes a pixel of its column,
 * so the middle is halfway between two lines, not halfway along the column.
 */
function middleOf(place: number, from: number, size: number, count: number) {
  const i = Math.max(0, Math.min(count - 1, Math.floor(((place - from) / size) * count)))
  const edges = edgesOf(from, size, count)
  return (edges[i] + edges[i + 1]) / 2
}

type BandProps = { x?: number; y?: number; width?: number; height?: number }

/** The group under the pointer: a pale fill between its two lines. */
function HoverBand({ x = 0, y = 0, width = 0, height = 0, points, vertical, count }: BandProps & { points?: { x: number; y: number }[]; vertical: boolean; count: number }) {
  // With lines over the bars, Recharts gives the middle of the group and the size of the whole plot.
  const column = points ? width / Math.max(1, count) : width
  const left = points ? points[0].x - column / 2 : x
  const start = Math.round(vertical ? y : left) + 1
  const size = Math.max(0, Math.round(vertical ? y + height : left + column) - start)
  const box = vertical ? { x, y: start, width, height: size } : { x: start, y, width: size, height }
  return (
    // It would lie over the bars as well, so it goes back behind them.
    <ZIndexLayer zIndex={DefaultZIndexes.cursorRectangle}>
      <rect data-slot="bar-chart-cursor" {...box} className="yk-bar-chart-cursor forced-colors:fill-transparent" />
    </ZIndexLayer>
  )
}

const STACK_GAP = 2

/** How many groups there are and whether lines stand between them, then the bars side by side in one, which of them this is, and the space between two. */
type Group = { count: number; lined: boolean; abreast: number; position: number; space: number }

type BarShapeProps = BandProps & { value?: unknown; fill?: string; payload?: Row }

/**
 * One bar. A part of a stacked bar gives up 2px on the side nearer zero, so the
 * parts stand apart and the total keeps its height. It fades while another group is
 * under the pointer or the arrow keys.
 */
function BarShape({ x = 0, y = 0, width = 0, height = 0, value, fill = "", payload, vertical, rtl, group }: BarShapeProps & { vertical: boolean; rtl: boolean; group: Group }) {
  const plot = usePlotArea()
  const active = useActiveTooltipDataPoints<Row>()
  const elsewhere = useIsTooltipActive() && Boolean(active?.length) && !active?.includes(payload as Row)
  const box = { x: Math.min(x, x + width), y: Math.min(y, y + height), width: Math.abs(width), height: Math.abs(height) }
  if (!box.width || !box.height) return null
  if (group.lined && plot) {
    const { count, abreast, position, space } = group
    const thick = vertical ? box.height : box.width
    const middle = vertical ? middleOf(box.y + thick / 2, plot.y, plot.height, count) : middleOf(box.x + thick / 2, plot.x, plot.width, count)
    const start = middle - (abreast * thick + (abreast - 1) * space) / 2 + position * (thick + space)
    if (vertical) box.y = start
    else box.x = start
  }
  const [from, to] = Array.isArray(value) ? (value as [number, number]) : [0, 0]
  const size = vertical ? box.width : box.height
  // The part that stands on zero has nothing below it. A sliver keeps 1px, so it never disappears.
  const gap = Math.min(Math.abs(from), Math.abs(to)) > 1e-9 ? Math.min(STACK_GAP, Math.max(0, size - 1)) : 0
  const positive = from + to > 0
  if (vertical) {
    box.width -= gap
    if (positive !== rtl) box.x += gap
  } else {
    box.height -= gap
    if (!positive) box.y += gap
  }
  return (
    <Rectangle
      {...box}
      radius={2}
      fill={fill}
      className={cn("yk-bar-chart-bar motion-reduce:transition-none", elsewhere && "yk-bar-chart-bar-faded")}
    />
  )
}

/**
 * A bar chart from rows of data. It works out the scale, the width of the bars
 * and the place of the tooltip, and takes its colors from --chart-1 to --chart-5.
 * The chart takes focus, and the arrow keys walk its groups with the tooltip.
 *
 * For a chart this one cannot draw, compose Recharts inside ChartContainer.
 */
function BarChart({
  data,
  index,
  categories,
  lines: lineKeys = [],
  title,
  config,
  type = "default",
  layout = "horizontal",
  valueFormatter = formatNumber,
  indexFormatter,
  heading,
  showTotals = false,
  showLegend = showTotals,
  showTooltip = true,
  showGridLines = true,
  // The axis with the names is on, the one with the values is off.
  showXAxis = layout !== "vertical",
  showYAxis = layout === "vertical",
  minValue,
  maxValue,
  className,
  ...props
}: BarChartProps) {
  const rtl = useDirection() === "rtl"
  const vertical = layout === "vertical"
  const percent = type === "percent"
  const stacked = percent || type === "stacked"

  // The bars thin out before the space between them goes: 4px where there is room, less on a phone.
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [room, setRoom] = React.useState<number>()
  React.useEffect(() => {
    const chart = rootRef.current?.querySelector("[data-slot=chart]")
    if (!chart) return
    const observer = new ResizeObserver(([entry]) => setRoom(Math.round(vertical ? entry.contentRect.height : entry.contentRect.width)))
    observer.observe(chart)
    return () => observer.disconnect()
  }, [vertical])

  const over = vertical || percent ? [] : lineKeys
  // A thin line needs the most contrast with the bars. On a light page that is the first
  // color, the darkest, so the lines pick first there. On a dark one the bars keep it.
  const lightOrder = (i: number) => (i < categories.length ? over.length + i : i - categories.length)
  const series = toSeries([...categories, ...over], config, over.length ? lightOrder : undefined)
  const barSeries = series.slice(0, categories.length)
  const scale = scaleOf(data, categories, stacked, percent, minValue, maxValue, over)

  const formatIndex = (value: unknown) => shorten(indexFormatter ? indexFormatter(String(value)) : String(value))
  const formatTick = percent ? formatPercent : valueFormatter
  const sideLabels = vertical ? data.map((row) => formatIndex(row[index])) : scale.ticks.map(formatTick)
  const sideWidth = showYAxis ? axisWidth(sideLabels, vertical ? 7 : 7.5) : 0

  // A value axis along the bottom centers its first and last numbers on the ends of the plot, so half of each needs room.
  const overhang = vertical && showXAxis ? Math.ceil(longest(scale.ticks.map(formatTick)) * 3.75) : 0

  const column = Math.max(0, (room ?? 0) - (vertical ? 30 : sideWidth)) / Math.max(1, data.length)
  const abreast = stacked ? 1 : categories.length
  // One bar in a narrow column still keeps 6px to its lines, where its label starts too. On a phone the bar needs the room more.
  const side = Math.max(column * SIDE, abreast === 1 ? Math.min(6, column * 0.3) : 0)
  const space = Math.max(1, Math.min(4, Math.round((column - 2 * side) / abreast / 4)))
  const barGap = !room ? 4 : (abreast - 1) * space < column - 2 * side ? space : 0
  const lined = showGridLines || (!vertical && showXAxis)
  const inMiddle: Place = (x, plot) => (plot && lined ? middleOf(x, plot.x, plot.width, data.length) : x)

  const indexAxis = { type: "category" as const, dataKey: (row: Row) => String(row[index]), tickFormatter: formatIndex }
  const valueAxis = {
    type: "number" as const,
    domain: scale.domain,
    ticks: scale.ticks,
    // Down the side every number fits. Along the bottom of a phone some leave, evenly.
    interval: vertical ? ("equidistantPreserveStart" as const) : (0 as const),
    tickFormatter: formatTick,
    allowDataOverflow: minValue !== undefined || maxValue !== undefined,
  }
  const axisLook = { tickLine: false, axisLine: false }
  const zero = scale.domain[0] < 0 && scale.domain[1] > 0

  const Chart = over.length ? ComposedChart : RechartsBarChart

  return (
    <ChartFrame ref={rootRef} slot="bar-chart" {...{ series, data, valueFormatter, heading, showLegend, showTotals, className }} {...props}>
      <Chart
        accessibilityLayer
        data={data}
        aria-label={title}
        layout={layout}
        stackOffset={percent ? "expand" : stacked ? "sign" : undefined}
        barGap={barGap}
        barCategoryGap={room ? side : `${SIDE * 100}%`}
        margin={{ top: 0, right: rtl && showYAxis ? 0 : overhang, bottom: !vertical && showXAxis ? INDEX_LABELS_HEIGHT : 0, left: !rtl && showYAxis ? 0 : overhang }}
      >
        {showGridLines ? (
          <CartesianGrid
            horizontal={vertical}
            vertical={!vertical}
            horizontalCoordinatesGenerator={({ offset }) => edgesOf(offset.top, offset.height, data.length)}
            verticalCoordinatesGenerator={({ offset }) => edgesOf(offset.left, offset.width, data.length)}
          />
        ) : null}
        {!vertical && showXAxis ? <IndexLabels labels={data.map((row) => formatIndex(row[index]))} place="between" rtl={rtl} grid={showGridLines} /> : null}
        <XAxis
          {...(vertical ? valueAxis : indexAxis)}
          {...axisLook}
          tickMargin={10}
          hide={!vertical || !showXAxis}
          reversed={rtl}
        />
        <YAxis
          {...(vertical ? { ...indexAxis, interval: "equidistantPreserveStart" as const } : valueAxis)}
          {...axisLook}
          tickMargin={8}
          width={sideWidth}
          hide={!showYAxis}
          orientation={rtl ? "right" : "left"}
        />
        {zero ? <ReferenceLine {...(vertical ? { x: 0 } : { y: 0 })} /> : null}
        {showTooltip ? (
          <ChartTooltip
            cursor={<HoverBand vertical={vertical} count={data.length} />}
            position={{ x: 0, y: 0 }}
            isAnimationActive={false}
            content={
              <ChartPanel
                vertical={vertical}
                half={(width) => width / Math.max(1, data.length) / 2}
                valueFormatter={valueFormatter}
                reach={(row) => {
                  if (percent) return 1
                  const [low, high] = reachOf(row, categories, stacked, over)
                  // A row of negative values has its free end below, and the tooltip stands over the zero line.
                  return Math.min(vertical && high === 0 ? low : high, scale.domain[1])
                }}
              />
            }
          />
        ) : null}
        {(rtl && !vertical && !stacked ? barSeries.toReversed() : barSeries).map(({ category, name }, i) => (
          <Bar
            key={name}
            name={name}
            dataKey={(row: Row) => toNumber(row[category])}
            fill={`var(--color-${name})`}
            stackId={stacked ? "stack" : undefined}
            shape={(bar: BarShapeProps) => <BarShape {...bar} vertical={vertical} rtl={rtl} group={{ count: data.length, lined, abreast, position: stacked ? 0 : i, space: barGap }} />}
            maxBarSize={32}
            isAnimationActive={false}
          />
        ))}
        {series.slice(categories.length).map(({ category, name }) => (
          <Line key={name} {...lineLook(data, category, name, inMiddle)} shape={(line: LineDrawShapeProps) => <PlacedLine {...line} place={inMiddle} />} />
        ))}
      </Chart>
    </ChartFrame>
  )
}

export { BarChart }
export type { BarChartProps }
