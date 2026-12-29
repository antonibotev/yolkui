"use client"

// What the ready charts share: the scale, the legend, the tooltip and the frame around them.

import * as React from "react"
import { AreaRevealShape, type AreaRevealShapeProps, LineDrawShape, type LineDrawShapeProps, type PlotArea, usePlotArea, useXAxisScale, useYAxisScale } from "recharts"

import { type ChartConfig, ChartContainer, ChartStyle, ChartTooltipContent } from "@/components/ui/chart"
import { cn } from "@/lib/utils"

export type Row = Record<string, unknown>

export interface ReadyChartProps extends Omit<React.ComponentProps<"div">, "title" | "children"> {
  /** The rows: one object for each point along the chart. */
  data: Row[]
  /** The key in each row that names the point: the month, the country. */
  index: string
  /** The keys in each row to draw, one series for each. */
  categories: string[]
  /** What the chart shows. A screen reader reads it as the chart's name. */
  title: string
  /** The label and the color of a category, by its key. Without a color, a category takes the next of --chart-1 to --chart-5. */
  config?: ChartConfig
  /** Writes the values: on the axis, in the tooltip and in the legend. */
  valueFormatter?: (value: number) => string
  /** Writes the names on the axis. The tooltip keeps the full name. */
  indexFormatter?: (value: string) => string
  /** What stands beside the legend, above the chart: a label and a total. */
  heading?: React.ReactNode
  /** Names the colors above the chart. Without it, only the tooltip does. */
  showLegend?: boolean
  /** Shows the legend with each category's sum. */
  showTotals?: boolean
  showTooltip?: boolean
  showGridLines?: boolean
  /** The axis along the bottom. The names are there from the start, the values (bars that run across) only when asked for. */
  showXAxis?: boolean
  /** The axis at the side. The values are there only when asked for, the names (bars that run across) from the start. */
  showYAxis?: boolean
  /** Where the value axis starts. Without it, 0, or below the lowest negative value. */
  minValue?: number
  /** Where the value axis ends. Without it, a round number above the highest value. */
  maxValue?: number
}

// One locale, so the server and the browser write the same number.
const numberFormat = new Intl.NumberFormat("en-US")
export const formatNumber = (value: number) => numberFormat.format(value)
export const formatPercent = (value: number) => `${Math.round(value * 100)}%`

const LONGEST_LABEL = 20

export const toNumber = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : undefined)
export const shorten = (label: string) => (label.length > LONGEST_LABEL ? `${label.slice(0, LONGEST_LABEL - 1).trimEnd()}…` : label)
// Room for the longest label of a side axis at 12px, so the axis has its width before anything is measured.
export const longest = (labels: string[]) => Math.max(0, ...labels.map((label) => label.length))
// Digits are wider than letters.
export const axisWidth = (labels: string[], letter: number) => Math.max(40, Math.ceil(longest(labels) * letter + 16))

/** The lowest and the highest point the marks of one row reach. */
export function rowExtent(row: Row, categories: string[], stacked: boolean): [number, number] {
  let low = 0
  let high = 0
  for (const category of categories) {
    const value = toNumber(row[category]) ?? 0
    if (stacked) {
      if (value < 0) low += value
      else high += value
    } else {
      low = Math.min(low, value)
      high = Math.max(high, value)
    }
  }
  return [low, high]
}

/** Round steps of 1, 2, 2.5 or 5 times a power of ten, about four of them. */
export function valueScale(low: number, high: number, minValue?: number, maxValue?: number) {
  const from = minValue ?? low
  const to = maxValue ?? high
  const span = to > from ? to - from : 1
  const power = 10 ** Math.floor(Math.log10(span / 4))
  const step = [1, 2, 2.5, 5, 10].map((size) => size * power).find((size) => size >= (span / 4) * (1 - 1e-9))!
  const clean = (value: number) => Number(value.toPrecision(12))
  const start = minValue ?? clean(Math.floor(from / step) * step)
  const end = maxValue ?? clean(Math.ceil((from + span) / step) * step)
  const ticks: number[] = []
  for (let i = Math.ceil(start / step - 1e-9); i * step <= end + step * 1e-9; i++) ticks.push(clean(i * step))
  return { domain: [start, end] as [number, number], ticks }
}

/** Each category as a numbered series, so its key can hold spaces, dots or anything else. */
export function toSeries(categories: string[], config?: ChartConfig, lightOrder?: (i: number) => number) {
  const token = (i: number) => `var(--chart-${(i % 5) + 1})`
  return categories.map((category, i) => {
    const item = config?.[category]
    const fallback = lightOrder ? { theme: { light: token(lightOrder(i)), dark: token(i) } } : { color: token(i) }
    const color = item?.theme ? { theme: item.theme } : item?.color ? { color: item.color } : fallback
    return { category, name: `series-${i}`, label: item?.label ?? category, icon: item?.icon, color }
  })
}

/** The lowest and the highest point of a row, with the lines that run over its bars. */
export function reachOf(row: Row, categories: string[], stacked: boolean, lines: string[] = []): [number, number] {
  const [low, high] = rowExtent(row, categories, stacked)
  const values = lines.map((line) => toNumber(row[line])).filter((value) => value !== undefined)
  return [Math.min(low, ...values), Math.max(high, ...values)]
}

/** The scale of the rows: round numbers, or shares of 100%. */
export function scaleOf(data: Row[], categories: string[], stacked: boolean, percent: boolean, minValue?: number, maxValue?: number, lines?: string[]) {
  if (percent) return { domain: [0, 1] as [number, number], ticks: [0, 0.25, 0.5, 0.75, 1] }
  const extents = data.map((row) => reachOf(row, categories, stacked, lines))
  return valueScale(Math.min(0, ...extents.map(([low]) => low)), Math.max(0, ...extents.map(([, high]) => high)), minValue, maxValue)
}

const seriesNumber = (name: unknown) => Number(String(name).replace("series-", ""))

type ChartPanelProps = React.ComponentProps<typeof ChartTooltipContent> & {
  coordinate?: { x?: number; y?: number }
  vertical?: boolean
  /** How far the marks of a group reach on each side of its center, from the width of the plot. */
  half: (plotWidth: number) => number
  reach: (row: Row) => number
  /** How far a dot stands above that point: half its height. A bar ends on the point itself. */
  dot?: number
  valueFormatter: (value: number) => string
}

/** The tooltip, 8px past the end of the group's highest bar or 16px past the edge of its highest dot, or beside the group when there is no room above it. */
export function ChartPanel({ vertical = false, half: halfOf, reach, dot = 0, valueFormatter, coordinate, ...props }: ChartPanelProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const plot = usePlotArea()
  const xScale = useXAxisScale()
  const yScale = useYAxisScale()
  // A dot is small, so the tooltip leaves it more space than a bar.
  const space = dot ? 16 : 8
  const gap = space + dot
  const row = props.payload?.[0]?.payload as Row | undefined
  const shown = Boolean(props.active && row && plot)
  const end = row ? reach(row) : 0
  const x = vertical ? (xScale?.(end) ?? 0) : (coordinate?.x ?? 0)
  const y = vertical ? (coordinate?.y ?? 0) : (yScale?.(end) ?? 0)
  const right = plot ? plot.x + plot.width : 0
  const left = plot?.x ?? 0

  const half = plot ? halfOf(plot.width) : 0

  // Placed once its size is known, before the browser paints: inside the chart's sides, and below its top edge.
  React.useLayoutEffect(() => {
    const box = ref.current
    if (!box) return
    const { offsetWidth: width, offsetHeight: height } = box
    const chart = box.closest<HTMLElement>("[data-slot=chart]")
    const above = chart ? chart.offsetTop : 0
    const chartHeight = chart?.offsetHeight ?? 0
    const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(value, high))
    let start: number
    let top: number
    if (vertical) {
      start = clamp(x + (end < 0 ? -width - 8 : 8), left, Math.max(left, right - width))
      top = clamp(y - height / 2, -above, Math.max(-above, chartHeight - height))
    } else if (y - gap - height >= -above) {
      start = clamp(x - width / 2, 0, Math.max(0, right - width))
      top = y - gap - height
    } else {
      const after = x + half + space
      start = clamp(after + width <= right ? after : x - half - space - width, 0, Math.max(0, right - width))
      top = Math.max(0, y)
    }
    box.style.left = `${start}px`
    box.style.top = `${top}px`
  })

  if (!shown) return null
  return (
    <div ref={ref} data-slot="chart-panel" className="absolute w-max max-w-64 transition-[left,top] duration-150 motion-reduce:transition-none">
      <ChartTooltipContent
        {...props}
        payload={[...(props.payload ?? [])].sort((a, b) => seriesNumber(a.name) - seriesNumber(b.name)).map((item) => ({ ...item, value: typeof item.value === "number" ? valueFormatter(item.value) : item.value }))}
      />
    </div>
  )
}

/** The width of a label at 12px, near enough to tell what fits. Chinese, Japanese and Korean letters are twice as wide. */
const labelWidth = (label: string) => [...label].reduce((width, letter) => width + (letter > "\u2e7f" ? 12 : 6.5), 0)

// From the middle of a line to its label, which leaves 6px beside the line, and from the label to the next line at least.
const LABEL_START = 6.5
const LABEL_GAP = 24
// A few points can stand closer: two labels under eight bars say too little.
const FEW = 8
const LABEL_GAP_FEW = 16

// Opaque, because it lies over the line of the grid.
const DARK_LINE = "stroke-chart-line"

/** The room IndexLabels takes under the plot: 4px of space, then 12px letters in a box of 15px. */
export const INDEX_LABELS_HEIGHT = 19
// Where the letters stand, from the end of the plot.
const BASELINE = 16

type IndexLabelsProps = {
  labels: string[]
  /** "between" when each point has a column of its own, "on" when it stands on its line. */
  place: "between" | "on"
  rtl: boolean
  /** Without the grid, the lines run only beside the labels. */
  grid: boolean
}

/** Which points get a label in a plot this wide, and the step between them. */
function labeled(labels: string[], place: IndexLabelsProps["place"], width: number) {
  const count = labels.length
  const slots = place === "between" ? count : Math.max(1, count - 1)
  const slot = width / slots
  const fits = Math.max(1, Math.ceil((LABEL_START + Math.max(0, ...labels.map(labelWidth)) + (count <= FEW ? LABEL_GAP_FEW : LABEL_GAP)) / slot))
  // Lines have one space less than points, so their last part comes out one short. From
  // every third on that hardly shows, and every second would leave half a part at the end.
  const least = fits === 1 ? 1 : Math.max(3, fits)
  // A step that divides the points evenly reads better: every 6 hours of 24, not every 5.
  const step = Array.from({ length: least }, (_, i) => least + i).find((each) => each < count && count % each === 0) ?? least
  const marks = labels.flatMap((label, i) => (i % step === 0 && i * slot + LABEL_START + labelWidth(label) <= width ? [{ label, i }] : []))
  return { slots, slot, step, marks }
}

/**
 * The names along the bottom, each beside a line that runs down from the plot. When
 * they do not all fit, every third or more stays, at even steps, on a darker line.
 */
export function IndexLabels({ labels, place, rtl, grid }: IndexLabelsProps) {
  const plot = usePlotArea()
  if (!plot || !labels.length) return null

  const { slots, slot, step, marks } = labeled(labels, place, plot.width)
  const bottom = plot.y + plot.height
  const lineAt = (i: number) => {
    const x = Math.round(plot.x + (rtl ? slots - i : i) * slot) + 0.5
    // The last line of the columns stays inside the plot, as the grid draws it.
    return place === "between" ? Math.min(x, plot.x + plot.width - 0.5) : x
  }

  return (
    <g data-slot="chart-index-labels" className="text-caption">
      {[...marks, { label: "", i: slots }].map(({ label, i }) => (
        <React.Fragment key={i}>
          <line x1={lineAt(i)} x2={lineAt(i)} y1={grid && step > 1 ? plot.y : bottom} y2={bottom + INDEX_LABELS_HEIGHT} className={step > 1 ? DARK_LINE : "stroke-border"} />
          {label ? (
            <text x={lineAt(i) + (rtl ? -LABEL_START : LABEL_START)} y={bottom + BASELINE} textAnchor={rtl ? "end" : "start"} className="fill-muted-foreground">
              {label}
            </text>
          ) : null}
        </React.Fragment>
      ))}
    </g>
  )
}

/** The line down the chart at the point under the pointer, as long as the line it covers. */
export function HoverLine({ points, labels, rtl }: { points?: { x: number; y: number }[]; /** The labels under the plot, when there are any. */ labels?: string[]; rtl: boolean }) {
  const plot = usePlotArea()
  if (!points?.length || !plot) return null
  const x = Math.round(points[0].x) + 0.5
  let long = false
  if (labels?.length) {
    const { slots, slot, marks } = labeled(labels, "on", plot.width)
    const place = Math.round((points[0].x - plot.x) / slot)
    const i = rtl ? slots - place : place
    long = i === slots || marks.some((mark) => mark.i === i)
  }
  return <line data-slot="chart-hover-line" x1={x} x2={x} y1={plot.y} y2={plot.y + plot.height + (long ? INDEX_LABELS_HEIGHT : 0)} className="stroke-chart-line-hover" />
}

// The surface under the chart: a Card names its own, and a page is --background.
export const SURFACE = "var(--avatar-cutout, var(--background))"

type DotProps = { cx?: number; cy?: number; index?: number }

/** Where a mark stands along the index axis, from the place Recharts gives it. */
export type Place = (x: number, plot?: PlotArea) => number

/** The middle of the 1px line at a point, which lies on a whole pixel. A mark on the point itself would stand up to half a pixel beside it. */
export const onLine: Place = (x) => Math.round(x) + 0.5

function PlacedDot({ place, cx = 0, ...props }: Omit<React.ComponentProps<"circle">, "cx"> & { cx?: number; place: Place }) {
  return <circle {...props} cx={place(cx, usePlotArea())} />
}

const move = <T extends { x: number | null }>(points: ReadonlyArray<T>, place: Place, plot?: PlotArea) => points.map((point) => (point.x == null ? point : { ...point, x: place(point.x, plot) }))

/** A line through the same places as its dots. */
export function PlacedLine({ place, points = [], ...props }: LineDrawShapeProps & { place: Place }) {
  return <LineDrawShape {...props} points={move(points, place, usePlotArea())} />
}

/** An area through the same places as its dots. */
export function PlacedArea({ place, points = [], baseLine, ...props }: AreaRevealShapeProps & { place: Place }) {
  const plot = usePlotArea()
  return <AreaRevealShape {...props} points={move(points, place, plot)} baseLine={Array.isArray(baseLine) ? move(baseLine, place, plot) : baseLine} />
}

/** How a line looks: 2px, with a hollow dot at the point under the pointer. */
export function lineLook(data: Row[], category: string, name: string, place: Place = (x) => x) {
  const color = `var(--color-${name})`
  const known = (i: number) => toNumber(data[i]?.[category]) !== undefined
  return {
    name,
    dataKey: (row: Row) => toNumber(row[category]),
    type: "linear" as const,
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    isAnimationActive: false,
    // A value with no neighbor has no line to stand on, so it gets a dot.
    dot: ({ cx, cy, index: i = 0 }: DotProps) => (cy != null && known(i) && !known(i - 1) && !known(i + 1) ? <PlacedDot key={i} place={place} cx={cx} cy={cy} r={3} fill={color} /> : <React.Fragment key={i} />),
    activeDot: ({ cx, cy }: DotProps) => <PlacedDot place={place} cx={cx} cy={cy} r={3.5} fill={SURFACE} stroke={color} strokeWidth={2} />,
  }
}

type ChartFrameProps = Omit<React.ComponentProps<"div">, "title" | "children"> & {
  slot: string
  series: ReturnType<typeof toSeries>
  data: Row[]
  valueFormatter: (value: number) => string
  heading?: React.ReactNode
  showLegend: boolean
  showTotals: boolean
  children: React.ComponentProps<typeof ChartContainer>["children"]
}

/** The heading and the legend, with the chart in the space below them. */
export function ChartFrame({ slot, series, data, valueFormatter, heading, showLegend, showTotals, className, children, ...props }: ChartFrameProps) {
  const id = `${slot}-${React.useId().replace(/[^\w-]/g, "")}`
  const colors = Object.fromEntries(series.map(({ name, label, color }) => [name, { label, ...color }])) as ChartConfig
  const labels = Object.fromEntries(series.map(({ name, label, icon }) => [name, { label, icon }])) as ChartConfig

  return (
    <div data-slot={slot} data-chart={id} className={cn("relative flex w-full min-w-0 flex-col h-76 gap-6 font-sans text-foreground", className)} {...props}>
      <ChartStyle id={id} config={colors} />
      {heading || showLegend ? (
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          {heading ? <div className="min-w-0">{heading}</div> : null}
          {showLegend ? (
            <ul data-slot="chart-legend" className="ms-auto flex flex-wrap gap-x-5 gap-y-1 text-caption">
              {series.map(({ category, name, label, icon: Icon }) => (
                <li key={name} className="flex items-center gap-1.5 [&>svg]:size-3 [&>svg]:text-muted-foreground [&>svg]:[stroke-width:3]">
                  {Icon ? <Icon /> : <span className="size-2 rounded-xs shrink-0 forced-color-adjust-none" style={{ backgroundColor: `var(--color-${name})` }} />}
                  <span className="text-muted-foreground">{label}</span>
                  {showTotals ? (
                    <span className="font-medium tabular-nums">{valueFormatter(data.reduce((sum, row) => sum + (toNumber(row[category]) ?? 0), 0))}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
      <ChartContainer
        config={labels}
        className={cn(
          "aspect-auto min-h-0 w-full flex-1",
          // The plot runs to the edges, and a line or a dot on the edge is not cut in half.
          "[&_.recharts-surface]:overflow-visible",
        )}
      >
        {children}
      </ChartContainer>
    </div>
  )
}
