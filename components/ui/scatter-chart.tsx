"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { useDirection } from "@base-ui/react/direction-provider"
import { CartesianGrid, Scatter, ScatterChart as RechartsScatterChart, usePlotArea, useXAxisScale, useYAxisScale, XAxis, YAxis } from "recharts"

import { axisWidth, ChartFrame, ChartPanel, formatNumber, INDEX_LABELS_HEIGHT, IndexLabels, onLine, type ReadyChartProps, type Row, SURFACE, toNumber, toSeries, valueScale } from "@/components/ui/chart-frame"
import { cn } from "@/lib/utils"

interface ScatterChartProps extends Pick<ReadyChartProps, "data" | "title" | "config" | "heading" | "showLegend" | "showTooltip" | "showGridLines" | "showXAxis" | "showYAxis">, Omit<React.ComponentProps<"div">, "title" | "children"> {
  /** The key in each row that places the dot across. */
  x: string
  /** The key in each row that places the dot up. */
  y: string
  /** The key in each row that names the dot, as the tooltip's title. */
  index?: string
  /** The key in each row that names its group. Each group has a color. */
  category?: string
  /** The names of the two values in the tooltip. */
  xLabel?: string
  yLabel?: string
  xFormatter?: (value: number) => string
  yFormatter?: (value: number) => string
}

type Point = { i: number; x: number; y: number; row: Row }

/** The dot under the pointer or the keyboard, by its place in the data. The other dots fade. */
const ActiveDot = React.createContext<number | undefined>(undefined)

function Dot({ cx: left, cy: top, payload, fill }: { cx?: number; cy?: number; payload?: Point; fill?: string }) {
  const active = React.useContext(ActiveDot)
  if (left == null || top == null) return null
  // Its two hover lines lie on whole pixels, and cross in its middle.
  const [cx, cy] = [onLine(left), onLine(top)]
  return (
    <g data-slot="scatter-chart-dot">
      {/* A dot is small, so the space around it answers the pointer too. */}
      <circle cx={cx} cy={cy} r={12} fill="transparent" />
      {active !== undefined && active === payload?.i ? (
        <circle cx={cx} cy={cy} r={3.5} fill={SURFACE} stroke={fill} strokeWidth={2} className="forced-color-adjust-none" />
      ) : (
        <circle cx={cx} cy={cy} r={4} fill={fill} className={cn("transition-opacity duration-150 forced-color-adjust-none motion-reduce:transition-none", active !== undefined && "opacity-35")} />
      )}
    </g>
  )
}

const drawDot = (dot: object) => <Dot {...dot} />

/** Two lines through the active dot, one to each axis, and its tooltip. */
function Marker({ point, label, rows }: { point: Point; label?: React.ReactNode; rows: { name: string; value: string }[] }) {
  const [chart, setChart] = React.useState<Element | null>(null)
  const plot = usePlotArea()
  const left = useXAxisScale()?.(point.x)
  const top = useYAxisScale()?.(point.y)
  if (!plot || left === undefined || top === undefined) return null
  const across = onLine(left)
  const down = onLine(top)
  return (
    <g ref={(node) => setChart(node?.closest(".recharts-wrapper") ?? null)} data-slot="chart-hover-line" className="stroke-chart-line-hover">
      <line x1={plot.x} x2={plot.x + plot.width} y1={down} y2={down} />
      <line x1={across} x2={across} y1={plot.y} y2={plot.y + plot.height} />
      {chart
        ? createPortal(
            <div className="pointer-events-none absolute start-0 top-0" dir="ltr">
              <ChartPanel
                active
                coordinate={{ x: left, y: top }}
                half={() => 4}
                dot={4}
                reach={() => point.y}
                valueFormatter={formatNumber}
                hideIndicator
                hideLabel={!label}
                labelFormatter={() => label}
                payload={rows.map((row) => ({ ...row, dataKey: row.name, payload: point, graphicalItemId: row.name }))}
              />
            </div>,
            chart,
          )
        : null}
    </g>
  )
}

/** The lines of the grid, on whole pixels as the lines beside the names. The ticks stand at even steps, from one end of the plot to the other. */
const linesOf = (from = 0, size = 0, ticks: number[]) => ticks.map((_, i) => onLine(from + (i * size) / Math.max(1, ticks.length - 1)))

const extent = (values: number[]) => {
  if (!values.length) return valueScale(0, 1)
  const low = Math.min(...values)
  const high = Math.max(...values)
  // Dots far from zero would all stand in one corner, so the scale starts near the lowest.
  return valueScale(low >= 0 && low < (high - low) / 2 ? 0 : low, high)
}

/**
 * A scatter chart from rows of data: one dot for each row, placed by two numbers,
 * to show if one goes up with the other. A row without both numbers has no dot.
 *
 * The chart takes focus, and the arrow keys walk the dots from the lowest x to the
 * highest, with the tooltip.
 */
function ScatterChart({
  data,
  x,
  y,
  index,
  category,
  title,
  config,
  xLabel = x,
  yLabel = y,
  xFormatter = formatNumber,
  yFormatter = formatNumber,
  heading,
  showLegend = false,
  showTooltip = true,
  showGridLines = true,
  showXAxis = true,
  showYAxis = false,
  className,
  onKeyDown,
  onFocus,
  onBlur,
  ...props
}: ScatterChartProps) {
  // The last dot shown, so the arrow keys go on from it.
  const [at, setAt] = React.useState<number>()
  const [open, setOpen] = React.useState(false)
  const rtl = useDirection() === "rtl"

  const groups = category ? [...new Set(data.map((row) => String(row[category])))] : [yLabel]
  const series = toSeries(groups, config)
  // Recharts draws every dot again when what it gets is new, and Safari sends no mouseleave
  // for a dot that is gone, so its tooltip would stay. Hover keeps the same rows, scales,
  // margin and handlers.
  const { points, rows, across, up } = React.useMemo(() => {
    const points = data.flatMap((row, i): Point[] => {
      const [left, top] = [toNumber(row[x]), toNumber(row[y])]
      return left === undefined || top === undefined ? [] : [{ i, x: left, y: top, row }]
    })
    const across = extent(points.map((point) => point.x))
    const up = extent(points.map((point) => point.y))
    if (!category) return { points, across, up }
    const rows = new Map<string, Point[]>()
    for (const point of points) {
      const name = String(point.row[category])
      rows.set(name, [...(rows.get(name) ?? []), point])
    }
    return { points, rows, across, up }
  }, [data, x, y, category])
  const margin = React.useMemo(() => ({ top: 0, right: 0, bottom: showXAxis ? INDEX_LABELS_HEIGHT : 0, left: 0 }), [showXAxis])
  const point = open && showTooltip ? points.find(({ i }) => i === at) : undefined
  const group = point && category ? series.find((each) => each.category === String(point.row[category])) : undefined

  const show = (i: number | undefined) => {
    setAt(i)
    setOpen(i !== undefined)
  }
  const enter = React.useCallback((dot: { payload?: Point }) => {
    setAt(dot.payload?.i)
    setOpen(dot.payload !== undefined)
  }, [])
  const leave = React.useCallback(() => setOpen(false), [])

  // Recharts walks an axis with the arrow keys, not dots, so two dots over one value
  // would be one stop. These walk the dots.
  const walk = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || !showTooltip || (event.target as Element).getAttribute("role") !== "application") return
    const next = rtl ? "ArrowLeft" : "ArrowRight"
    const back = rtl ? "ArrowRight" : "ArrowLeft"
    if (event.key === "Escape") setOpen(false)
    else if (event.key === "Enter") setOpen(!open)
    else if (event.key === next || event.key === back) {
      event.preventDefault()
      const order = [...points].sort((a, b) => a.x - b.x || a.y - b.y)
      const place = order.findIndex(({ i }) => i === at)
      show(order[Math.max(0, Math.min(order.length - 1, place + (event.key === next ? 1 : -1)))]?.i)
    }
  }

  return (
    <ActiveDot.Provider value={point?.i}>
      <ChartFrame
        slot="scatter-chart"
        {...{ series, data, valueFormatter: yFormatter, heading, showLegend, className }}
        showTotals={false}
        {...props}
        onKeyDown={walk}
        onFocus={(event) => {
          onFocus?.(event)
          // A click focuses the chart too, and must not open the first dot.
          if (showTooltip && event.target.getAttribute("role") === "application" && event.target.matches(":focus-visible"))
            show(points.some(({ i }) => i === at) ? at : points.reduce<Point | undefined>((first, each) => (!first || each.x < first.x || (each.x === first.x && each.y < first.y) ? each : first), undefined)?.i)
        }}
        onBlur={(event) => {
          onBlur?.(event)
          setOpen(false)
        }}
      >
        <RechartsScatterChart accessibilityLayer={false} role="application" tabIndex={0} aria-label={title} margin={margin}>
          {showGridLines ? (
            <CartesianGrid
              horizontalCoordinatesGenerator={({ offset }) => linesOf(offset.top, offset.height, up.ticks)}
              verticalCoordinatesGenerator={({ offset }) => linesOf(offset.left, offset.width, across.ticks)}
            />
          ) : null}
          {showXAxis ? <IndexLabels labels={across.ticks.map(xFormatter)} place="on" rtl={rtl} grid={showGridLines} /> : null}
          <XAxis type="number" dataKey="x" domain={across.domain} ticks={across.ticks} interval={0} hide reversed={rtl} />
          <YAxis
            type="number"
            dataKey="y"
            domain={up.domain}
            ticks={up.ticks}
            interval={0}
            tickFormatter={yFormatter}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            width={showYAxis ? axisWidth(up.ticks.map(yFormatter), 7.5) : 0}
            hide={!showYAxis}
            orientation={rtl ? "right" : "left"}
          />
          {point ? (
            <Marker
              point={point}
              rows={[
                { name: xLabel, value: xFormatter(point.x) },
                { name: yLabel, value: yFormatter(point.y) },
              ]}
              label={
                index || group ? (
                  <>
                    {index ? <div>{String(point.row[index])}</div> : null}
                    {group ? (
                      <div className={cn("flex items-center gap-2 leading-none font-normal text-muted-foreground", index && "mt-2.5")}>
                        <span className="size-2 rounded-xs shrink-0 forced-color-adjust-none" style={{ backgroundColor: `var(--color-${group.name})` }} />
                        {group.label}
                      </div>
                    ) : null}
                  </>
                ) : null
              }
            />
          ) : null}
          {series.map(({ category: name, name: key }) => (
            <Scatter
              key={key}
              name={key}
              data={rows ? rows.get(name) : points}
              fill={`var(--color-${key})`}
              isAnimationActive={false}
              shape={drawDot}
              onMouseEnter={enter}
              onMouseLeave={leave}
            />
          ))}
        </RechartsScatterChart>
      </ChartFrame>
    </ActiveDot.Provider>
  )
}

export { ScatterChart }
export type { ScatterChartProps }
