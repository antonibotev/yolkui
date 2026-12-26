"use client"

import * as React from "react"
import { Pie, PieChart, Sector, type PieSectorShapeProps } from "recharts"

import { type ChartConfig, ChartContainer, ChartStyle } from "@/components/ui/chart"
import { formatNumber, formatPercent, type ReadyChartProps, toNumber, toSeries } from "@/components/ui/chart-frame"
import { cn } from "@/lib/utils"

interface DonutChartProps extends Pick<ReadyChartProps, "data" | "index" | "title" | "valueFormatter" | "showLegend">, Omit<React.ComponentProps<"div">, "title" | "children"> {
  /** The key in each row that holds the value. */
  category: string
  /** The label and the color of a part, by its name in the rows. Without a color, a part takes the next of --chart-1 to --chart-5. */
  config?: ChartConfig
  /** What the total counts. It stands under the total, in the middle of the ring. */
  label?: React.ReactNode
}

/** The part under the pointer, by its place in the data. */
const ActivePart = React.createContext<number | undefined>(undefined)

/** One part of the ring. It fades while the pointer is on another. */
function Part({ index, ...sector }: PieSectorShapeProps) {
  const active = React.useContext(ActivePart)
  return <Sector {...sector} className={cn("transition-opacity duration-150 forced-color-adjust-none motion-reduce:transition-none", active !== undefined && active !== index && "opacity-35")} />
}

/**
 * A ring from rows of data: how a total splits into a few parts. The total stands
 * in the middle, and a part under the pointer takes its place. With showLegend, a list
 * beside the ring has every value as text. Without it, screen readers still get the list.
 *
 * It reads best with five parts or fewer: add the small ones up into one row.
 */
function DonutChart({ data, index, category, title, config, label, valueFormatter = formatNumber, showLegend = false, className, ...props }: DonutChartProps) {
  const id = `donut-chart-${React.useId().replace(/[^\w-]/g, "")}`
  const [active, setActive] = React.useState<number>()

  const series = toSeries(data.map((row) => String(row[index])), config)
  // A ring has no room for less than nothing.
  const values = React.useMemo(() => data.map((row) => Math.max(0, toNumber(row[category]) ?? 0)), [data, category])
  const total = values.reduce((sum, value) => sum + value, 0)
  const share = (value: number) => formatPercent(total ? value / total : 0)
  const colors = Object.fromEntries(series.map(({ name, label: text, color }) => [name, { label: text, ...color }])) as ChartConfig
  const shown = active !== undefined && active < series.length ? active : undefined
  const leave = () => setActive(undefined)

  // Recharts makes every part again whenever the pie renders, and Safari never says that
  // the pointer left a part that was made again under it. So the ring renders for new
  // data only, and a hover reaches its parts through ActivePart.
  const ring = React.useMemo(
    () => (
      <ChartContainer config={{}} aria-hidden className="aspect-auto size-full" initialDimension={{ width: 176, height: 176 }}>
        <PieChart accessibilityLayer={false} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
          <Pie
            // With nothing to split, the ring is one pale part.
            data={total ? values.map((value) => ({ value })) : [{ value: 1 }]}
            dataKey="value"
            innerRadius="78%"
            outerRadius="100%"
            startAngle={90}
            endAngle={-270}
            // 2px between the parts, at the middle of the ring's width.
            paddingAngle={1.5}
            cornerRadius={2}
            stroke="none"
            rootTabIndex={-1}
            isAnimationActive={false}
            onMouseEnter={(_, i) => total && setActive(i)}
            onMouseLeave={() => setActive(undefined)}
            shape={(sector: PieSectorShapeProps) => <Part {...sector} fill={total ? `var(--color-series-${sector.index})` : "var(--muted)"} />}
          />
        </PieChart>
      </ChartContainer>
    ),
    [values, total],
  )

  return (
    <div
      role="group"
      aria-label={title}
      data-slot="donut-chart"
      data-chart={id}
      className={cn("flex w-full min-w-0 flex-wrap items-center justify-center gap-x-10 gap-y-6 font-sans text-foreground", className)}
      {...props}
    >
      <ChartStyle id={id} config={colors} />
      <div className="relative size-44 shrink-0">
        <ActivePart.Provider value={shown}>{ring}</ActivePart.Provider>
        <div data-slot="donut-chart-center" className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
          <span className="text-h3 tabular-nums">{valueFormatter(shown === undefined ? total : values[shown])}</span>
          {shown === undefined && !label ? null : <span className="max-w-full truncate text-caption text-muted-foreground">{shown === undefined ? label : series[shown].label}</span>}
        </div>
      </div>
      <ul data-slot="chart-legend" className={showLegend ? "flex flex-1 flex-col min-w-44 text-caption" : "sr-only"}>
        {series.map(({ name, label: text, icon: Icon }, i) => (
          <li
            key={name}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={leave}
            className={cn(
              "flex items-center gap-1.5 py-1.25 transition-opacity duration-150 [&>svg]:size-3 [&>svg]:text-muted-foreground [&>svg]:[stroke-width:3] motion-reduce:transition-none [&>svg]:shrink-0",
              shown !== undefined && shown !== i && "opacity-35",
            )}
          >
            {Icon ? <Icon /> : <span className="size-2 rounded-xs shrink-0 forced-color-adjust-none" style={{ backgroundColor: `var(--color-${name})` }} />}
            <span className="min-w-0 flex-1 truncate text-muted-foreground">{text}</span>{" "}
            <span className="font-medium tabular-nums">{valueFormatter(values[i])}</span>{" "}
            <span className="w-9 shrink-0 text-end text-muted-foreground tabular-nums">{share(values[i])}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export { DonutChart }
export type { DonutChartProps }
