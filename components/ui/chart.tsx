"use client"

import * as React from "react"
import * as RechartsPrimitive from "recharts"
import type { TooltipValueType } from "recharts"

import { cn } from "@/lib/utils"

// The selector that turns each mode on. Dark answers to the `.dark` class and to data-mode="dark".
const MODES = { light: "", dark: '.dark, [data-mode="dark"]' } as const

const INITIAL_DIMENSION = { width: 320, height: 200 } as const
type TooltipNameType = number | string

/**
 * The label and the color of each series, by its data key:
 * `{ desktop: { label: "Desktop", color: "var(--chart-1)" } }`. The chart gets the
 * color as `var(--color-desktop)`. `theme` gives one color per mode in place of `color`.
 */
export type ChartConfig = Record<
  string,
  {
    label?: React.ReactNode
    icon?: React.ComponentType
  } & ({ color?: string; theme?: never } | { color?: never; theme: Record<keyof typeof MODES, string> })
>

const ChartContext = React.createContext<{ config: ChartConfig } | null>(null)

function useChart() {
  const context = React.useContext(ChartContext)
  if (!context) throw new Error("useChart must be used within a <ChartContainer />")
  return context
}

type ChartContainerProps = React.ComponentProps<"div"> & {
  /** The label and the color of each series, by its data key. */
  config: ChartConfig
  /** One Recharts chart: BarChart, LineChart, AreaChart, PieChart and the rest. */
  children: React.ComponentProps<typeof RechartsPrimitive.ResponsiveContainer>["children"]
  /** The size the server draws before the browser measures the box. */
  initialDimension?: { width: number; height: number }
}

/**
 * The frame around a Recharts chart. It sizes the chart to its box (16:9 unless
 * you set a height), paints the axes, the grid and the hover cursor from the
 * theme, and hands each series its color as `var(--color-<key>)`.
 *
 * The chart takes focus, and the arrow keys walk its points with the tooltip.
 * Say what it shows with `aria-label` on the Recharts chart: a screen reader reads it
 * as the chart's name. (`title` works too, but the browser shows it as a hint on hover.)
 */
function ChartContainer({ id, className, children, config, initialDimension = INITIAL_DIMENSION, ...props }: ChartContainerProps) {
  const uniqueId = React.useId()
  const chartId = `chart-${id ?? uniqueId.replace(/:/g, "")}`
  const ref = React.useRef<HTMLDivElement | null>(null)

  // A chart with no name is "application" to a screen reader, and nothing more.
  const [sized, setSized] = React.useState(false)
  React.useEffect(() => {
    const root = ref.current
    if (process.env.NODE_ENV === "production" || !root) return
    const check = () => {
      const surface = root.querySelector('svg[role="application"]')
      if (!surface) return false
      const named = surface.hasAttribute("aria-label") || surface.hasAttribute("aria-labelledby") || surface.querySelector(":scope > title")?.textContent?.trim()
      if (!named) console.warn('ChartContainer: give the chart a name that says what it shows, with aria-label on the Recharts chart: <BarChart aria-label="Visitors by month">.')
      return true
    }
    if (check()) return
    // Recharts draws once it has measured the box, which can be after this effect.
    const observer = new MutationObserver(() => {
      if (check()) observer.disconnect()
    })
    observer.observe(root, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [])

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        ref={ref}
        data-slot="chart"
        data-chart={chartId}
        className={cn(
          "flex aspect-video justify-center font-sans text-caption text-foreground",
          // Until the browser measures the box, the chart has the size of initialDimension, which can be wider than a phone.
          !sized && "overflow-hidden",
          // Axis labels: Recharts 3 names the text itself; the first selector is for a chart written for Recharts 2.
          "[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-axis-tick-value[fill='#666']]:fill-muted-foreground! [&_.recharts-polar-angle-axis-tick_text]:fill-muted-foreground! [&_.recharts-polar-radius-axis-tick_text]:fill-muted-foreground!",
          // Recharts anchors the axis labels by left and right, which dir="rtl" would turn around.
          "[&_.recharts-surface]:[direction:ltr]",
          "[&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border",
          "[&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted [&_.recharts-radial-bar-background-sector]:fill-muted",
          "[&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-sector[stroke='#fff']]:stroke-transparent",
          // A click on a bar or a slice leaves no outline. The keyboard's focus shows on the chart, and on a part that takes Tab itself, as a pie does.
          "[&_.recharts-layer]:outline-none [&_.recharts-sector]:outline-none [&_.recharts-surface]:outline-none",
          "[&_.recharts-layer:focus-visible]:outline-2 [&_.recharts-layer:focus-visible]:outline-ring [&_.recharts-layer:focus-visible]:outline-solid",
          "[&_.recharts-surface:focus-visible]:rounded-sm [&_.recharts-surface:focus-visible]:outline-2 [&_.recharts-surface:focus-visible]:outline-offset-2 [&_.recharts-surface:focus-visible]:outline-ring [&_.recharts-surface:focus-visible]:outline-solid",
          className,
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        {/* Recharts reads Math.random() as it renders, and Next.js with cacheComponents stops the build on that outside a Suspense. */}
        <React.Suspense>
          <RechartsPrimitive.ResponsiveContainer initialDimension={initialDimension} onResize={() => setSized(true)}>{children}</RechartsPrimitive.ResponsiveContainer>
        </React.Suspense>
      </div>
    </ChartContext.Provider>
  )
}

/** The style element that sets `--color-<key>` for each series of one chart, in light and in dark. */
function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
  const colorConfig = Object.entries(config).filter(([, item]) => item.theme ?? item.color)
  if (!colorConfig.length) return null

  const css = Object.entries(MODES)
    .map(([mode, selector]) => {
      const scope = selector
        ? selector
            .split(", ")
            .map((part) => `${part} [data-chart=${id}]`)
            .join(", ")
        : `[data-chart=${id}]`
      const lines = colorConfig
        .map(([key, item]) => {
          const color = item.theme?.[mode as keyof typeof MODES] ?? item.color
          return color ? `  --color-${key}: ${color};` : null
        })
        .filter(Boolean)
      return `${scope} {\n${lines.join("\n")}\n}`
    })
    .join("\n")

  return <style dangerouslySetInnerHTML={{ __html: css }} />
}

/** Recharts' Tooltip. Give it `content={<ChartTooltipContent />}` for the theme's look. */
const ChartTooltip = RechartsPrimitive.Tooltip

type ChartTooltipContentProps = React.ComponentProps<typeof RechartsPrimitive.Tooltip> &
  React.ComponentProps<"div"> & {
    /** Leaves out the line that names the point: the month, the category. */
    hideLabel?: boolean
    /** Leaves out the mark beside each series. */
    hideIndicator?: boolean
    /** The mark beside each series: a square, a bar, or a dashed line. */
    indicator?: "line" | "dot" | "dashed"
    /** The key in the config or the data that names each series. */
    nameKey?: string
    /** The key in the config or the data that gives the label. */
    labelKey?: string
  } & Omit<RechartsPrimitive.DefaultTooltipContentProps<TooltipValueType, TooltipNameType>, "accessibilityLayer">

/**
 * What the tooltip shows: the point's label, then each series with its mark, its
 * name from the config and its value. A screen reader hears it as the arrow keys
 * move through the chart.
 */
function ChartTooltipContent({
  active,
  payload,
  className,
  indicator = "dot",
  hideLabel = false,
  hideIndicator = false,
  label,
  labelFormatter,
  labelClassName,
  formatter,
  color,
  nameKey,
  labelKey,
}: ChartTooltipContentProps) {
  const { config } = useChart()

  const tooltipLabel = React.useMemo(() => {
    if (hideLabel || !payload?.length) return null
    const [item] = payload
    const key = `${labelKey ?? item?.dataKey ?? item?.name ?? "value"}`
    const itemConfig = getPayloadConfigFromPayload(config, item, key)
    const value = !labelKey && typeof label === "string" ? (config[label]?.label ?? label) : itemConfig?.label
    if (labelFormatter) return <div className={cn("font-medium", labelClassName)}>{labelFormatter(value, payload)}</div>
    if (!value) return null
    return <div className={cn("font-medium", labelClassName)}>{value}</div>
  }, [label, labelFormatter, payload, hideLabel, labelClassName, config, labelKey])

  if (!active || !payload?.length) return null

  const nestLabel = payload.length === 1 && indicator !== "dot"

  return (
    <div
      data-slot="chart-tooltip-content"
      // Recharts' own tooltip is a live region, so the keyboard's walk through the points is heard. This one keeps that.
      role="status"
      aria-live="assertive"
      className={cn(
        "grid items-start min-w-32 gap-2.5 rounded-lg bg-popover p-3 font-sans text-caption text-popover-foreground",
        "shadow-(--popover-shadow) ring-1 ring-hairline forced-colors:border forced-colors:border-[CanvasText]",
        className,
      )}
    >
      {!nestLabel ? tooltipLabel : null}
      <div className="grid gap-2.5">
        {payload
          .filter((item) => item.type !== "none")
          .map((item, index) => {
            const key = `${nameKey ?? item.name ?? item.dataKey ?? "value"}`
            const itemConfig = getPayloadConfigFromPayload(config, item, key)
            const indicatorColor = color ?? item.payload?.fill ?? item.color

            return (
              <div
                key={index}
                className={cn(
                  "flex w-full flex-wrap items-stretch gap-2 [&>svg]:size-3 [&>svg]:text-muted-foreground [&>svg]:[stroke-width:3]",
                  indicator === "dot" && "items-center",
                )}
              >
                {formatter && item?.value !== undefined && item.name ? (
                  formatter(item.value, item.name, item, index, item.payload)
                ) : (
                  <>
                    {itemConfig?.icon ? (
                      <itemConfig.icon />
                    ) : (
                      !hideIndicator && (
                        <div
                          data-slot="chart-tooltip-indicator"
                          className={cn(
                            "shrink-0 rounded-xs border-(--color-border) bg-(--color-bg) forced-color-adjust-none",
                            indicator === "dot" && "size-2",
                            indicator === "line" && "w-1",
                            indicator === "dashed" && "w-0 border-[1.5px] border-dashed bg-transparent",
                            nestLabel && indicator === "dashed" && "my-0.5",
                          )}
                          style={{ "--color-bg": indicatorColor, "--color-border": indicatorColor } as React.CSSProperties}
                        />
                      )
                    )}
                    <div className={cn("flex flex-1 justify-between gap-4 leading-none", nestLabel ? "items-end" : "items-center")}>
                      <div className="grid gap-1.5">
                        {nestLabel ? tooltipLabel : null}
                        <span className="text-muted-foreground">{itemConfig?.label ?? item.name}</span>
                      </div>
                      {item.value != null && <span className="font-medium tabular-nums">{typeof item.value === "number" ? item.value.toLocaleString() : String(item.value)}</span>}
                    </div>
                  </>
                )}
              </div>
            )
          })}
      </div>
    </div>
  )
}

/** Recharts' Legend. Give it `content={<ChartLegendContent />}` for the theme's look. */
const ChartLegend = RechartsPrimitive.Legend

type ChartLegendContentProps = React.ComponentProps<"div"> & {
  /** Shows the color square where the config gives the series an icon. */
  hideIcon?: boolean
  /** The key in the config or the data that names each series. */
  nameKey?: string
} & RechartsPrimitive.DefaultLegendContentProps

/** The legend: each series as a color square, or its icon from the config, and its label. */
function ChartLegendContent({ className, hideIcon = false, payload, verticalAlign = "bottom", nameKey }: ChartLegendContentProps) {
  const { config } = useChart()
  if (!payload?.length) return null

  return (
    <div data-slot="chart-legend-content" className={cn("flex flex-wrap items-center justify-center gap-x-4 gap-y-1", verticalAlign === "top" ? "pb-3" : "pt-3", className)}>
      {payload
        .filter((item) => item.type !== "none")
        .map((item, index) => {
          const key = `${nameKey ?? item.dataKey ?? "value"}`
          const itemConfig = getPayloadConfigFromPayload(config, item, key)
          return (
            <div key={index} className="flex items-center gap-1.5 [&>svg]:size-3 [&>svg]:text-muted-foreground [&>svg]:[stroke-width:3]">
              {itemConfig?.icon && !hideIcon ? <itemConfig.icon /> : <div className="size-2 rounded-xs shrink-0 forced-color-adjust-none" style={{ backgroundColor: item.color }} />}
              {itemConfig?.label}
            </div>
          )
        })}
    </div>
  )
}

// Finds a series' entry in the config: by the name the data row gives it under `key`, else by `key` itself.
function getPayloadConfigFromPayload(config: ChartConfig, payload: unknown, key: string) {
  if (typeof payload !== "object" || payload === null) return undefined

  const inner = "payload" in payload && typeof payload.payload === "object" && payload.payload !== null ? payload.payload : undefined
  let configKey = key

  if (key in payload && typeof payload[key as keyof typeof payload] === "string") {
    configKey = payload[key as keyof typeof payload] as string
  } else if (inner && key in inner && typeof inner[key as keyof typeof inner] === "string") {
    configKey = inner[key as keyof typeof inner] as string
  }

  return configKey in config ? config[configKey] : config[key]
}

export { ChartContainer, ChartLegend, ChartLegendContent, ChartStyle, ChartTooltip, ChartTooltipContent }
