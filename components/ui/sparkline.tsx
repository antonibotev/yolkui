"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"

import { cn } from "@/lib/utils"

interface SparklineProps extends Omit<React.ComponentProps<"span">, "title" | "children" | "color"> {
  /** The values in order. A null leaves a gap. */
  data: readonly (number | null | undefined)[]
  /** What the chart shows and where it is heading: "Visitors, up 12% in 30 days". A screen reader reads it in place of the drawing. */
  title: string
  /** Lines and areas fill the height from the lowest value to the highest. Bars start at zero. */
  type?: "line" | "area" | "bar"
  /** Any CSS color. */
  color?: string
}

// Half of the 2px line, so its edge is not cut off at the top and the bottom.
const box = "relative inline-block h-8 w-28 max-w-full shrink-0 p-px align-middle"

/**
 * A chart the size of a word: the course of a number, beside the number itself.
 * It has no axes and no tooltip, so the exact values belong in the text around it.
 */
function Sparkline({ data, title, type = "line", color = "var(--chart-1)", className, style, ...props }: SparklineProps) {
  const fillId = React.useId()
  const rtl = useDirection() === "rtl"

  const values = data.map((value) => (typeof value === "number" && Number.isFinite(value) ? value : undefined))
  const known = values.filter((value) => value !== undefined)
  const root = { role: "img", "aria-label": title, "data-slot": "sparkline", "data-type": type, style: { color, ...style }, ...props } as const

  if (type === "bar") {
    const low = Math.min(0, ...known)
    const range = Math.max(0, ...known) - low || 1
    return (
      <span {...root} className={cn(box, className)}>
        <span className="flex size-full gap-0.5">
          {values.map((value, i) => (
            <span key={i} className="relative min-w-0 flex-1">
              {value ? (
                <span
                  data-slot="sparkline-bar"
                  className="absolute inset-x-0 min-h-px rounded-[1px] bg-current forced-color-adjust-none"
                  style={{ bottom: `${((Math.min(0, value) - low) / range) * 100}%`, height: `${(Math.abs(value) / range) * 100}%` }}
                />
              ) : null}
            </span>
          ))}
        </span>
      </span>
    )
  }

  const low = Math.min(...known)
  const range = Math.max(...known) - low
  const round = (value: number) => Math.round(value * 100) / 100
  // The runs of values between the gaps, as points in a box of 100 by 100.
  const runs: { x: number; y: number }[][] = [[]]
  values.forEach((value, i) => {
    if (value === undefined) return void runs.push([])
    runs[runs.length - 1].push({
      x: round(values.length > 1 ? (i / (values.length - 1)) * 100 : 50),
      // A flat line runs through the middle.
      y: round(range ? 100 - ((value - low) / range) * 100 : 50),
    })
  })
  const lines = runs.filter((run) => run.length > 1).map((run) => `M${run.map(({ x, y }) => `${x} ${y}`).join("L")}`)
  const dots = runs.filter((run) => run.length === 1).map(([{ x, y }]) => `M${x} ${y}h0`)
  const areas = runs.filter((run) => run.length > 1).map((run) => `M${run[0].x} 100L${run.map(({ x, y }) => `${x} ${y}`).join("L")}L${run[run.length - 1].x} 100Z`)

  return (
    <span {...root} className={cn(box, className)}>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden
        // The drawing stretches to its box, and the lines keep their width.
        className={cn("block size-full overflow-visible fill-none stroke-current stroke-2 [&_path]:[vector-effect:non-scaling-stroke]", rtl && "-scale-x-100")}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {type === "area" && areas.length ? (
          <>
            <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" className="[stop-opacity:0.12] dark:[stop-opacity:0.2]" />
              <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
            </linearGradient>
            <path d={areas.join("")} fill={`url(#${fillId})`} stroke="none" />
          </>
        ) : null}
        {lines.length ? <path data-slot="sparkline-line" d={lines.join("")} /> : null}
        {dots.length ? <path data-slot="sparkline-dot" d={dots.join("")} className="stroke-4" /> : null}
      </svg>
    </span>
  )
}

export { Sparkline }
export type { SparklineProps }
