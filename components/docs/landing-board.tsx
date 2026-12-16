"use client"

import * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Atom,
  Bold,
  Bookmark,
  Bot,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Circle,
  Copy,
  Ellipsis,
  Eraser,
  Fingerprint,
  Flame,
  Folder,
  Gem,
  Ghost,
  GitBranch,
  Hand,
  Image as ImageIcon,
  Italic,
  Layers,
  LayoutGrid,
  LayoutList,
  Link,
  LocateFixed,
  Minus,
  Monitor,
  Moon,
  MousePointer2,
  Orbit,
  Pencil,
  Plus,
  Rocket,
  RotateCw,
  Send,
  Sparkles,
  Sun,
  Terminal,
  Trash2,
  Type,
  Underline,
  Undo2,
  UserPlus,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react"
import type { DateRange } from "react-day-picker"

import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupSeparator } from "@/components/ui/button-group"
import { Calendar } from "@/components/ui/calendar"
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsTrigger,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxSearch,
  ComboboxValue,
} from "@/components/ui/combobox"
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu"
import { Field, FieldItem, FieldLabel, FieldLegend } from "@/components/ui/field"
import { Input, PasswordInput } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { Pagination } from "@/components/ui/pagination"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useTheme } from "@/components/theme-toggle"
import { useThemeSwitchClass } from "@/components/docs/theme-button"
import type { Theme } from "@/lib/theme"
import { Slider, SliderLabel, SliderValue } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Toolbar, ToolbarButton, ToolbarSeparator, ToolbarToggleGroup, ToolbarToggleItem } from "@/components/ui/toolbar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import styles from "./landing-board.module.css"

/** The board's size: every piece below has a fixed spot on it. */
const BOARD_WIDTH = 1440
const BOARD_HEIGHT = 640

/** A card on the board: the soft surface, or the dialog's elevation for the charts. */
const softCard = "rounded-xl bg-card shadow-soft"
const raisedCard = "rounded-xl bg-card shadow-(--dialog-shadow) ring-1 ring-hairline"

/** The charts' small mono captions. */
const chartCaption = "text-overline-mono text-muted-foreground"

// A separator in the two vertical toolbars takes 12px between the gaps around it, as in the layout.
const separatorZone = "aria-[orientation=horizontal]:mt-1.5 aria-[orientation=horizontal]:mb-1.25"

/** Places a piece at its spot on the board. */
function Spot({ x, y, className, children }: { x: number; y: number; className?: string; children: React.ReactNode }) {
  return (
    <div className="absolute" style={{ left: x, top: y }}>
      {/* Each piece hydrates on its own: React hydrates a Suspense boundary in a task
          of its own, so the page's script runs as many short tasks, not one long one.
          The page streams the pieces in one by one, and each fades in as it arrives. */}
      <React.Suspense>
        <div className={cn(styles.appear, className)} style={{ "--wave": x } as React.CSSProperties}>
          {children}
        </div>
      </React.Suspense>
    </div>
  )
}

// Requests per hour, 40 columns: null draws a dot (no traffic), the colour says
// whether the dot is a quiet hour that still had a request.
const requests: Array<{ value: number | null; active: boolean }> = [
  { value: null, active: false },
  { value: null, active: false },
  { value: null, active: true },
  { value: null, active: false },
  { value: null, active: true },
  { value: null, active: false },
  { value: null, active: true },
  ...[
    6.6, 10.38, 5.66, 7.55, 18.87, 23.58, 14.15, 22.64, 28.3, 35.85, 61.32, 67.92, 58.49, 72.64, 78.3, 59.43, 66.98, 81.13,
    65.09, 61.32, 79.25, 69.81, 41.51, 33.96, 19.81, 13.21, 8.49, 6.6, 4.72,
  ].map((value) => ({ value, active: true })),
  { value: null, active: false },
  { value: null, active: true },
  { value: null, active: false },
  { value: null, active: false },
]

// Each column is 36 minutes of the day (40 across 24 hours). A bar's height is a
// share of the busiest column; under the pointer it reads as a count.
const requestsPerPercent = 30
const columnMinutes = (24 * 60) / requests.length
const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(Math.round(minutes % 60)).padStart(2, "0")}`

// With the pointer on a column, every other bar and dot fades to 35%, so the one
// it is on stands out; hover written by hand, so only where hover exists. One rule
// that leaves out the bar under the pointer: a second rule bringing that bar back
// to full lost to the first in the production stylesheet, whose order differs.
const chartFade =
  "transition-opacity duration-150 motion-reduce:transition-none [@media(hover:hover)]:group-has-[[data-chart-hit]:hover]/chart:not-[[data-chart-hit]:hover>*]:opacity-35"

const requestsTip = TooltipPrimitive.createHandle<string>()

// Sets data-revealed on a chart the first time half of it is in view and its piece
// has finished fading in, which starts its marks coming in (landing-board.module.css).
function useReveal<T extends HTMLElement | SVGSVGElement>() {
  const ref = React.useRef<T>(null)
  React.useEffect(() => {
    const node = ref.current
    if (!node) return
    let cancelled = false
    const piece = node.closest<HTMLElement>(`.${styles.appear}`)
    const faded = Promise.all(piece?.getAnimations?.().map((animation) => animation.finished) ?? []).catch(() => {})
    const reveal = () =>
      faded.then(() => {
        if (!cancelled) node.dataset.revealed = ""
      })
    if (typeof IntersectionObserver === "undefined") {
      reveal()
      return () => {
        cancelled = true
      }
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        reveal()
        observer.disconnect()
      },
      { threshold: 0.5 },
    )
    observer.observe(node)
    return () => {
      cancelled = true
      observer.disconnect()
    }
  }, [])
  return ref
}

function RequestsChart() {
  const reveal = useReveal<HTMLElement>()
  return (
    <figure ref={reveal} aria-label="Requests in the last 24 hours" className={cn(raisedCard, "flex h-48 w-108 flex-col gap-4 p-4")}>
      <figcaption className="flex h-4 items-center justify-between">
        <span className={chartCaption}>Requests</span>
        <span className={chartCaption}>Last 24 hours</span>
      </figcaption>
      <div className="flex min-h-0 flex-1 flex-col" aria-hidden="true">
        <div className="group/chart flex min-h-0 flex-1">
          {requests.map((bar, index) => {
            const dot = (
              <div
                className={cn(
                  "min-h-1 w-1 shrink-0 rounded-full",
                  styles.grow,
                  bar.active ? "bg-indigo-600 dark:bg-indigo-400" : "bg-gray-300 dark:bg-gray-700",
                  chartFade,
                )}
                style={
                  {
                    height: bar.value === null ? 4 : `round(${bar.value}%, 1px)`,
                    "--bar": index,
                  } as React.CSSProperties
                }
              />
            )
            const count = bar.value === null ? 12 : Math.round(bar.value * requestsPerPercent)
            return (
              <div
                key={index}
                className={cn(
                  "group/slot relative flex min-w-1.25 flex-1 items-end justify-center",
                  index % 10 === 0
                    ? "shadow-[inset_1px_0_0_var(--color-gray-300)] dark:shadow-[inset_1px_0_0_var(--color-gray-700)]"
                    : index === requests.length - 1
                      ? // Each column draws the line at its start, so the last one also
                        // closes the day with a major line at its end (24:00).
                        "shadow-[inset_1px_0_0_var(--color-gray-200),inset_-1px_0_0_var(--color-gray-300)] dark:shadow-[inset_1px_0_0_var(--color-gray-800),inset_-1px_0_0_var(--color-gray-700)]"
                      : "shadow-[inset_1px_0_0_var(--color-gray-200)] dark:shadow-[inset_1px_0_0_var(--color-gray-800)]",
                )}
              >
                {/* The column under the pointer, bar or not: a pale fill between
                    its two lines. */}
                <span
                  className={cn(
                    "absolute inset-y-0 start-px bg-muted opacity-0 [@media(hover:hover)]:group-hover/slot:opacity-100",
                    index === requests.length - 1 ? "end-px" : "end-0",
                  )}
                />
                {bar.active ? (
                  <TooltipTrigger
                    handle={requestsTip}
                    // Outside the tooltip's own provider a trigger takes Base UI's
                    // 600ms; ours open at once.
                    delay={0}
                    payload={`${clock(index * columnMinutes)}–${clock((index + 1) * columnMinutes)} · ${count.toLocaleString("en-US")} requests`}
                    render={
                      // The whole column is the target, line included, so the
                      // targets meet and the pointer is never between two; the
                      // bar is centred after the line.
                      <span
                        data-chart-hit=""
                        className="absolute inset-0 flex cursor-default items-end justify-center ps-px"
                      />
                    }
                  >
                    {dot}
                  </TooltipTrigger>
                ) : (
                  <span className="relative">{dot}</span>
                )}
              </div>
            )
          })}
          {/* One tooltip for every column: moving along the bars moves it and
              changes its text, instead of closing one and opening the next. */}
          <Tooltip handle={requestsTip}>
            {({ payload }) => <TooltipContent sideOffset={8}>{payload as string}</TooltipContent>}
          </Tooltip>
        </div>
        <div className="flex h-3.5 shadow-[inset_-1px_0_0_var(--color-gray-300)] dark:shadow-[inset_-1px_0_0_var(--color-gray-700)]">
          {["00", "06", "12", "18"].map((hour) => (
            <div key={hour} className="flex h-3.5 min-w-0 flex-1">
              <div className="h-3.5 w-px bg-gray-300 dark:bg-gray-700" />
              <span className="ps-1.25 font-mono text-caption leading-3.5 text-muted-foreground">{hour}</span>
            </div>
          ))}
        </div>
      </div>
    </figure>
  )
}

const tokensInput =
  "M0 65.17 L7.172 59.37 L14.345 67.41 L21.517 72.29 L28.69 64.28 L35.862 59.8 L43.034 52.2 L50.207 51.91 L57.379 54.53 L64.552 58.38 L71.724 52.42 L78.897 38.52 L86.069 41.77 L93.241 43.88 L100.414 39.69 L107.586 32.45 L114.759 34.83 L121.931 38.62 L129.103 33.02 L136.276 23.45 L143.448 28.39 L150.621 26.91 L157.793 32.07 L164.966 41.49 L172.138 40.19 L179.31 31.48 L186.483 30.08 L193.655 38.7 L200.828 44.33 L208 39.27"
const tokensOutput =
  "M0 76.77 L7.172 77 L14.345 83.61 L21.517 82 L28.69 71.53 L35.862 75.77 L43.034 75.13 L50.207 71.38 L57.379 64.55 L64.552 73.37 L71.724 73.25 L78.897 61.7 L86.069 60.93 L93.241 63.49 L100.414 58.72 L107.586 53.67 L114.759 60.5 L121.931 64.66 L129.103 52.71 L136.276 47.96 L143.448 59.15 L150.621 61.53 L157.793 56.98 L164.966 61.75 L172.138 66.66 L179.31 65.61 L186.483 60.58 L193.655 63.13 L200.828 71.55 L208 67.23"

// The two lines' points, one a day, read back from their paths; a point's height
// (out of 98) is its share of 4M tokens. The last point is 11 December.
const pathPoints = (path: string) => [...path.matchAll(/[ML](\S+) (\S+)/g)].map((m) => Number(m[2]))
const tokensIn = pathPoints(tokensInput)
const tokensOut = pathPoints(tokensOutput)
const tokenDays = tokensIn.length - 1
const tokensAt = (y: number) => `${(((98 - y) / 98) * 4).toFixed(1)}M`
const tokenDate = (index: number) =>
  new Date(Date.UTC(2026, 11, 11 - tokenDays + index)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })
const tokensTip = TooltipPrimitive.createHandle<string>()

function TokensChart() {
  const reveal = useReveal<HTMLElement>()
  const [day, setDay] = React.useState<number | null>(null)
  const at = (index: number) => `${(index / tokenDays) * 100}%`
  const pixel = (index: number) => `round(${at(index)}, 1px)`
  // The day under the pointer: the last day is the chart's end edge, whose line is
  // the container's inset 1px inside it, so the hover line and dots sit on that line,
  // not on the pixel past it.
  const hoverAt = (index: number) => (index === tokenDays ? "calc(100% - 1px)" : pixel(index))
  return (
    <figure ref={reveal} aria-label="Tokens in the last 30 days" className={cn(raisedCard, "flex h-45 w-64.25 flex-col gap-4 p-4")}>
      <figcaption className="flex h-4 items-center justify-between">
        <span className={chartCaption}>Tokens</span>
        <span className={chartCaption}>Last 30 days</span>
      </figcaption>
      <div
        aria-hidden="true"
        onPointerLeave={() => setDay(null)}
        className="relative flex min-h-0 flex-1 shadow-[inset_-1px_0_0_var(--color-gray-200)] dark:shadow-[inset_-1px_0_0_var(--color-gray-800)]"
      >
        {/* A line at each day, set on a whole pixel: 29 columns do not divide the
            chart's width, and lines between two pixels came out in different grays. */}
        {Array.from({ length: tokenDays }, (_, index) => (
          <div
            key={index}
            className="absolute top-0 h-full w-px bg-gray-200 dark:bg-gray-800"
            style={{ left: pixel(index) }}
          />
        ))}
        {/* The day under the pointer: a line down the chart and a dot on each line. */}
        {day !== null ? (
          <div className="pointer-events-none absolute top-0 h-full w-px bg-gray-300 dark:bg-gray-600" style={{ left: hoverAt(day) }} />
        ) : null}
        <svg viewBox="0 0 208 98" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full overflow-visible" fill="none">
          <path d={tokensInput} vectorEffect="non-scaling-stroke" className={cn(styles.rise, "stroke-cyan-400")} style={{ "--bar": 0 } as React.CSSProperties} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d={tokensOutput} vectorEffect="non-scaling-stroke" className={cn(styles.rise, "stroke-indigo-600 dark:stroke-indigo-400")} style={{ "--bar": 5 } as React.CSSProperties} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {day !== null ? (
          <>
            <div
              className="pointer-events-none absolute size-2.25 -translate-1/2 rounded-full bg-card shadow-[inset_0_0_0_2px_var(--color-cyan-400)]"
              style={{ left: `calc(${hoverAt(day)} + 0.5px)`, top: `${(tokensIn[day] / 98) * 100}%` }}
            />
            <div
              className="pointer-events-none absolute size-2.25 -translate-1/2 rounded-full bg-card shadow-[inset_0_0_0_2px_var(--color-indigo-600)] dark:shadow-[inset_0_0_0_2px_var(--color-indigo-400)]"
              style={{ left: `calc(${hoverAt(day)} + 0.5px)`, top: `${(tokensOut[day] / 98) * 100}%` }}
            />
          </>
        ) : null}
        {/* One target a day, the full height of the chart, meeting the next at the
            halfway point between two days, so the pointer is always on one. */}
        {tokensIn.map((_, index) => (
          <TooltipTrigger
            key={index}
            handle={tokensTip}
            // Outside the tooltip's own provider a trigger takes Base UI's 600ms;
            // ours open at once.
            delay={0}
            payload={`${tokenDate(index)} · Input ${tokensAt(tokensIn[index])} · Output ${tokensAt(tokensOut[index])}`}
            onPointerEnter={() => setDay(index)}
            render={
              <span
                className="absolute inset-y-0 cursor-default"
                style={{
                  left: at(Math.max(0, index - 0.5)),
                  width: `${((Math.min(tokenDays, index + 0.5) - Math.max(0, index - 0.5)) / tokenDays) * 100}%`,
                }}
              />
            }
          />
        ))}
        <Tooltip handle={tokensTip}>
          {({ payload }) => <TooltipContent sideOffset={8}>{payload as string}</TooltipContent>}
        </Tooltip>
      </div>
    </figure>
  )
}

// API requests per region: the index of the top filled cell, from the top of 20,
// and the region's count in millions (together the 8.4M of the caption).
const meters = [
  { region: "eu-west-1", level: 6, millions: 1.25 },
  { region: "us-west-2", level: 4, millions: 1.43 },
  { region: "eu-central-1", level: 5, millions: 1.34 },
  { region: "ap-southeast-1", level: 3, millions: 1.52 },
  { region: "us-east-1", level: 1, millions: 1.7 },
  { region: "ap-northeast-1", level: 13, millions: 0.63 },
  { region: "sa-east-1", level: 14, millions: 0.53 },
]
const metersTip = TooltipPrimitive.createHandle<string>()

// When a filled cell lights, in 16ms steps (--bar): each column starts 48ms after
// the one before and fills from the bottom over 900ms on an ease-out curve, quick
// at first and slowing as it nears its level, as the other charts move. The time
// a cell lights is when the curve 1 − (1 − t)³ reaches its place in the column.
// Whole milliseconds: the server and the browser round Math.cbrt differently in the
// last digits, which broke hydration.
const lightAt = (column: number, fromBottom: number, filled: number) =>
  Math.round(column * 48 + 900 * (1 - Math.cbrt(1 - fromBottom / filled))) / 16

function LevelMeter() {
  const reveal = useReveal<HTMLElement>()
  return (
    <figure ref={reveal} aria-label="API requests, total 8.4 million" className={cn(raisedCard, "flex h-43 w-61.25 flex-col gap-4 p-4")}>
      <figcaption className="flex h-4 items-center justify-between">
        <span className={chartCaption}>API requests</span>
        <span className={chartCaption}>
          Total <span className="text-foreground">8.4M</span>
        </span>
      </figcaption>
      <div
        aria-hidden="true"
        className="group/chart flex min-h-0 flex-1 gap-3 [--cell-empty:var(--color-gray-100)] [--cell-peak:var(--color-indigo-600)] dark:[--cell-empty:var(--color-gray-800)] dark:[--cell-peak:var(--color-indigo-400)]"
      >
        {meters.map(({ region, level, millions }, column) => (
          <div
            key={region}
            className={cn(
              "relative flex min-w-2 flex-1 flex-col gap-0.5 transition-opacity duration-150 motion-reduce:transition-none",
              // With the pointer on a column, the others fade to 35%.
              "[@media(hover:hover)]:group-has-[[data-chart-hit]:hover]/chart:not-has-[[data-chart-hit]:hover]:opacity-35",
            )}
          >
            {Array.from({ length: 20 }, (_, cell) => (
              <div
                key={cell}
                className={cn(
                  "min-h-px flex-1 rounded-[1px]",
                  // Filled cells light from the bottom up, column after column.
                  cell >= level && styles.light,
                  cell > level && styles.peak,
                  cell === level
                    ? "bg-(--cell-peak)"
                    : cell < level
                      ? "bg-(--cell-empty)"
                      : "bg-cyan-400",
                )}
                style={
                  cell >= level
                    ? ({
                        "--bar": lightAt(column, 19 - cell, 20 - level),
                        "--peak-for": `${(lightAt(column, 20 - cell, 20 - level) - lightAt(column, 19 - cell, 20 - level)) * 16}ms`,
                      } as React.CSSProperties)
                    : undefined
                }
              />
            ))}
            <TooltipTrigger
              handle={metersTip}
              // Outside the tooltip's own provider a trigger takes Base UI's 600ms;
              // ours open at once.
              delay={0}
              payload={`${region} · ${millions.toFixed(2)}M requests`}
              render={
                // Half the gap on each side, so the targets meet and the pointer
                // is never between two columns.
                <span data-chart-hit="" className="absolute inset-y-0 -inset-x-1.5 cursor-default" />
              }
            />
          </div>
        ))}
        {/* One tooltip for every column, as in Requests. */}
        <Tooltip handle={metersTip}>
          {({ payload }) => <TooltipContent sideOffset={8}>{payload as string}</TooltipContent>}
        </Tooltip>
      </div>
    </figure>
  )
}

/** Three rings, each the share of a daily goal. */
function ActivityRings() {
  const reveal = useReveal<SVGSVGElement>()
  const rings = [
    { r: 27, share: 0.75, className: "stroke-cyan-400" },
    { r: 19, share: 0.6, className: "stroke-indigo-600 dark:stroke-indigo-400" },
    { r: 11, share: 0.85, className: "stroke-amber-500" },
  ]
  return (
    <svg ref={reveal} role="img" aria-label="Goals: 75% builds, 60% tests, 85% reviews" viewBox="0 0 60 60" className="size-15" fill="none">
      {rings.map(({ r, share, className }, index) => {
        const length = 2 * Math.PI * r
        return (
          <g key={r}>
            <circle cx="30" cy="30" r={r} strokeWidth="6" className="stroke-secondary" />
            <circle
              cx="30"
              cy="30"
              r={r}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${length * share} ${length}`}
              transform="rotate(-90 30 30)"
              className={cn(styles.sweep, className)}
              style={{ "--length": length, "--bar": index * 6 } as React.CSSProperties}
            />
          </g>
        )
      })}
    </svg>
  )
}

function DateTile() {
  return (
    <time
      dateTime="2026-12-11"
      className={cn(softCard, "flex h-21.5 w-15 flex-col items-center justify-center gap-0.5")}
    >
      <span className="text-overline font-medium text-destructive uppercase">Dec</span>
      <span className="text-h1 font-semibold tracking-tight text-foreground">11</span>
      <span className="text-caption text-muted-foreground">Fri</span>
    </time>
  )
}

function Vote() {
  const [vote, setVote] = React.useState<0 | 1 | -1>(0)
  return (
    <div role="group" aria-label="Vote" className="flex w-13 flex-col gap-1 rounded-xl bg-soft p-1 shadow-soft">
      <Button
        variant="ghost"
        size="icon-xs"
        className="w-full rounded-lg"
        aria-label="Upvote"
        aria-pressed={vote === 1}
        onClick={() => setVote(vote === 1 ? 0 : 1)}
      >
        <ChevronUp strokeWidth={icon14} />
      </Button>
      <span className="flex h-5 items-center justify-center text-label-sm font-semibold text-foreground" aria-live="polite">
        {128 + vote}
      </span>
      <Button
        variant="ghost"
        size="icon-xs"
        className="w-full rounded-lg"
        aria-label="Downvote"
        aria-pressed={vote === -1}
        onClick={() => setVote(vote === -1 ? 0 : -1)}
      >
        <ChevronDown strokeWidth={icon14} />
      </Button>
    </div>
  )
}

const capabilities = [
  { label: "Vision", value: "vision" },
  { label: "Tools", value: "tools" },
  { label: "Files", value: "files" },
  { label: "Web search", value: "search" },
  { label: "Code", value: "code" },
]
type Capability = (typeof capabilities)[number]

function Capabilities() {
  return (
    <Combobox items={capabilities} multiple defaultValue={[capabilities[0], capabilities[1]]}>
      <ComboboxChips aria-label="Model capabilities" className="w-70">
        <ComboboxValue>
          {(values: Capability[]) => values.map((item) => <ComboboxChip key={item.value}>{item.label}</ComboboxChip>)}
        </ComboboxValue>
        <ComboboxChipsTrigger placeholder="Add a tool" aria-label="Add a capability" />
      </ComboboxChips>
      <ComboboxContent aria-label="Capabilities">
        <ComboboxSearch placeholder="Search" aria-label="Search capabilities" />
        <ComboboxEmpty>No capability found.</ComboboxEmpty>
        <ComboboxList>
          {(item: Capability) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

const notifyItems = [
  { value: "deployments", label: "Deployments" },
  { value: "builds", label: "Failed builds" },
  { value: "usage", label: "Usage limits" },
]

function NotifyCard() {
  const [value, setValue] = React.useState(["deployments", "builds"])
  return (
    <div className={cn(softCard, "w-43.75 p-4")}>
      <CheckboxGroup value={value} onValueChange={setValue} allValues={notifyItems.map((item) => item.value)} className="gap-4">
        <FieldLegend>Notify me about</FieldLegend>
        <Field>
          <FieldLabel>
            <Checkbox parent />
            All events
          </FieldLabel>
        </Field>
        <div className="flex flex-col gap-3 ps-6">
          {notifyItems.map((item) => (
            <Field key={item.value}>
              <FieldLabel>
                <Checkbox name="notify" value={item.value} />
                {item.label}
              </FieldLabel>
            </Field>
          ))}
        </div>
      </CheckboxGroup>
    </div>
  )
}

function RegionCard() {
  return (
    <div className={cn(softCard, "w-30.75 p-4")}>
      <Field>
        <RadioGroup name="region" defaultValue="us-east" className="gap-4">
          <FieldLegend>Region</FieldLegend>
          {[
            { value: "us-east", label: "US East" },
            { value: "eu-west", label: "EU West" },
            { value: "tokyo", label: "Tokyo" },
          ].map((region) => (
            <FieldItem key={region.value}>
              <FieldLabel>
                <RadioGroupItem value={region.value} />
                {region.label}
              </FieldLabel>
            </FieldItem>
          ))}
        </RadioGroup>
      </Field>
    </div>
  )
}

const runtimes = [
  { label: "Node.js 22.x", value: "22" },
  { label: "Node.js 20.x", value: "20" },
  { label: "Bun 1.2", value: "bun" },
]

/** The project menu, open on the board: a real menu, kept open, with a working submenu. */
// Lucide's 2 on its 24 grid draws a 1.33px line at 16 and 1.17 at 14; ours is 1.5 at
// every size below 24, so each icon takes the width for the size it is drawn at.
const icon16 = 2.25
const icon14 = 2.571

// Menu rows hold 14px icons beside the 14px text from md up and 16px ones beside the
// phone's 16px text; the line stays 1.5px at both sizes.
const menuIconStroke = "md:[stroke-width:2.571]"

function OpenMenu() {
  const [container, setContainer] = React.useState<HTMLDivElement | null>(null)
  const anchor = React.useRef<HTMLDivElement | null>(null)
  const popup = React.useRef<HTMLDivElement | null>(null)
  const subPopup = React.useRef<HTMLDivElement | null>(null)
  const [subOpen, setSubOpen] = React.useState(false)

  // This menu has no button that opened it, and the submenu treats it as a stranger:
  // focus going back to the menu, as it does when the pointer leaves "Move to", read
  // as focus leaving and closed the submenu before the pointer reached it; and opened
  // from the keyboard, the submenu kept focus on "Move to" instead of its first item.
  const changeSub = (open: boolean, details: { reason: string; event: Event }) => {
    const to = details.event instanceof FocusEvent ? details.event.relatedTarget : null
    if (!open && details.reason === "focus-out" && to instanceof Node && popup.current?.contains(to)) return
    setSubOpen(open)
    if (open && details.event instanceof KeyboardEvent) {
      requestAnimationFrame(() => subPopup.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus())
    }
  }

  // A menu that opens moves focus into itself. This one is open from the start, so
  // it would take the page's focus on load: hand it back until someone uses it.
  React.useEffect(() => {
    if (!container) return
    let frames = 0
    let id = 0
    const release = () => {
      const active = document.activeElement
      if (active instanceof HTMLElement && popup.current?.contains(active)) active.blur()
      if (++frames < 10) id = requestAnimationFrame(release)
    }
    id = requestAnimationFrame(release)
    return () => cancelAnimationFrame(id)
  }, [container])

  // An open menu sets hidden focus traps around itself (tabindex 0, aria-hidden),
  // which checkers flag as a hidden control. The menu's items are reached with Tab
  // as they are, so on a menu that never closes the traps leave the Tab order.
  React.useEffect(() => {
    if (!container) return
    const untrap = () =>
      container.querySelectorAll<HTMLElement>("[data-base-ui-focus-guard]").forEach((guard) => {
        if (guard.tabIndex !== -1) guard.tabIndex = -1
      })
    untrap()
    const observer = new MutationObserver(untrap)
    observer.observe(container, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [container])

  return (
    <div ref={setContainer} className="relative h-36.25 w-61.25">
      <div ref={anchor} className="absolute inset-x-0 top-0 h-0" />
      {container ? (
        <MenuPrimitive.Root open modal={false} onOpenChange={() => {}}>
          <MenuPrimitive.Portal container={container}>
            <MenuPrimitive.Positioner
              anchor={anchor}
              side="bottom"
              align="start"
              sideOffset={0}
              // It stays where the layout puts it: near the edge of the window it would
              // otherwise flip or slide to stay in view, and seem to stick while the page scrolls.
              collisionAvoidance={{ side: "none", align: "none" }}
              className="isolate z-10 outline-none">
              <MenuPrimitive.Popup
                ref={popup}
                aria-label="Project"
                className="relative flex w-61.25 flex-col rounded-lg bg-popover p-1 font-sans text-body text-popover-foreground shadow-(--popover-shadow) md:text-body-sm ring-1 ring-hairline outline-none dark:[--accent:var(--muted)]"
              >
                <DropdownMenuItem>
                  <Pencil strokeWidth={icon16} className={menuIconStroke} />
                  Rename
                  <DropdownMenuShortcut>F2</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Copy strokeWidth={icon16} className={menuIconStroke} />
                  Duplicate
                  <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuSub open={subOpen} onOpenChange={changeSub}>
                  <DropdownMenuSubTrigger>
                    <Folder strokeWidth={icon16} className={menuIconStroke} />
                    Move to
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent ref={subPopup}>
                    <DropdownMenuItem>Production</DropdownMenuItem>
                    <DropdownMenuItem>Staging</DropdownMenuItem>
                    <DropdownMenuItem>Archive</DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive">
                  <Trash2 strokeWidth={icon16} className={menuIconStroke} />
                  Delete project
                  <DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
                </DropdownMenuItem>
              </MenuPrimitive.Popup>
            </MenuPrimitive.Positioner>
          </MenuPrimitive.Portal>
        </MenuPrimitive.Root>
      ) : null}
    </div>
  )
}

/** The range shown at first: the 9th to the 17th of November. */
const firstRange: DateRange = { from: new Date(2026, 10, 9), to: new Date(2026, 10, 17) }

function RangeCalendar() {
  const [range, setRange] = React.useState<DateRange | undefined>(firstRange)
  return (
    <div className={cn(raisedCard, "flex h-72 w-64 justify-center p-1")}>
      <Calendar mode="range" selected={range} onSelect={setRange} defaultMonth={new Date(2026, 10, 1)} />
    </div>
  )
}

function Quantity() {
  const [count, setCount] = React.useState(1)
  return (
    <ButtonGroup aria-label="Replicas" className="w-35">
      <Button variant="soft" size="icon" aria-label="Fewer replicas" onClick={() => setCount((n) => Math.max(0, n - 1))}>
        <Minus strokeWidth={icon16} />
      </Button>
      <ButtonGroupSeparator />
      <Input
        inputMode="numeric"
        aria-label="Replicas"
        value={String(count)}
        onChange={(event) => {
          const next = Number(event.target.value)
          if (Number.isFinite(next)) setCount(next)
        }}
        className="[&_input]:text-center"
      />
      <ButtonGroupSeparator />
      <Button variant="soft" size="icon" aria-label="More replicas" onClick={() => setCount((n) => n + 1)}>
        <Plus strokeWidth={icon16} />
      </Button>
    </ButtonGroup>
  )
}

// The site's own theme: the same setting as the switch in the header, so changing
// one moves the other.
function BoardThemeSwitch() {
  const [theme, setTheme] = useTheme()
  const switchClass = useThemeSwitchClass()
  return (
    <SegmentedControl
      value={theme}
      onValueChange={(value) => setTheme(value as Theme)}
      aria-label="Theme"
      className={cn("w-78 *:flex-1", switchClass)}
    >
      <SegmentedControlItem value="light" data-choice="light">
        <Sun strokeWidth={icon16} />
        Light
      </SegmentedControlItem>
      <SegmentedControlItem value="dark" data-choice="dark">
        <Moon strokeWidth={icon16} />
        Dark
      </SegmentedControlItem>
      <SegmentedControlItem value="system" data-choice="system">
        <Monitor strokeWidth={icon16} />
        System
      </SegmentedControlItem>
    </SegmentedControl>
  )
}

// The copy button turns into a check for two seconds, whether or not the browser let
// the text be copied: on the board it shows what the button does.
function AddressField() {
  const input = React.useRef<HTMLInputElement>(null)
  const [copied, setCopied] = React.useState(false)

  React.useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  function copy() {
    navigator.clipboard?.writeText(`https://${input.current?.value ?? ""}`).catch(() => {})
    setCopied(true)
  }

  return (
    <InputGroup className="w-80.25">
      <InputGroupInput ref={input} aria-label="API address" defaultValue="api.acme.dev" />
      <InputGroupAddon>
        <InputGroupText>https://</InputGroupText>
      </InputGroupAddon>
      <InputGroupAddon align="inline-end">
        <InputGroupButton aria-label="Copy address" onClick={copy}>
          {copied ? <Check strokeWidth={icon14} /> : <Copy strokeWidth={icon14} />}
        </InputGroupButton>
      </InputGroupAddon>
      <span role="status" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </InputGroup>
  )
}

const currencies = [
  { label: "USD", value: "USD" },
  { label: "EUR", value: "EUR" },
  { label: "GBP", value: "GBP" },
]

/**
 * The home page's preview: a 1440 × 640 board of the library's components, each at a
 * fixed spot and all working. Narrower than 1440 it keeps its size: the window
 * cuts its sides, and on a phone it scrolls sideways.
 */
export function LandingBoard() {
  const outer = React.useRef<HTMLDivElement | null>(null)
  const board = React.useRef<HTMLDivElement | null>(null)

  // From md up the window shows the middle of the board and cuts the sides: a piece
  // wholly outside it leaves the Tab order and takes no input, so focus never lands
  // where no one can see it. On a phone the board scrolls, and every piece stays.
  React.useLayoutEffect(() => {
    const node = outer.current
    const inner = board.current
    if (!node || !inner) return
    const measure = () => {
      const clipped = getComputedStyle(node).overflowX !== "auto"
      const view = node.getBoundingClientRect()
      for (const spot of inner.children) {
        if (!(spot instanceof HTMLElement)) continue
        const box = spot.getBoundingClientRect()
        spot.inert = clipped && (box.right <= view.left || box.left >= view.right)
      }
    }
    measure()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    // The board is always at its real size, and its box scrolls sideways only (a box
    // that scrolls one way would scroll the other too, and let the board move up
    // and down while it loaded). A box that cuts its sides also cuts
    // top and bottom, and the cards' shadows reach 56 below them (the board keeps 24),
    // so the box runs 64 past the board above and below (over the empty space
    // around it; letting the pointer through there stopped the board scrolling by
    // touch in Safari on iOS); from 1440 up nothing is cut. On a phone it starts at the text's edge
    // and scrolls sideways; from md up it sits in the middle and the window
    // cuts what does not fit on both sides.
    <div
      ref={outer}
      className="-my-16 flex overflow-x-auto overflow-y-hidden overscroll-x-contain py-16 [scrollbar-width:none] md:justify-center md:overflow-x-hidden min-[90rem]:overflow-visible [&::-webkit-scrollbar]:hidden"
    >
      {/* On a phone the first pieces line up with the page's text, 16 from the edge
          (the board keeps 24 round its pieces). */}
      <div ref={board} className="relative -ms-2 shrink-0 md:ms-0" style={{ width: BOARD_WIDTH, height: BOARD_HEIGHT }}>
        <Spot x={24} y={24}>
          <Capabilities />
        </Spot>

        <Spot x={24} y={84}>
          <Toolbar orientation="vertical" variant="soft" size="sm" aria-label="Canvas tools">
            <ToolbarToggleGroup aria-label="Tool" defaultValue={[]}>
              <ToolbarToggleItem value="select" aria-label="Select">
                <MousePointer2 strokeWidth={icon16} />
              </ToolbarToggleItem>
              <ToolbarToggleItem value="hand" aria-label="Hand">
                <Hand strokeWidth={icon16} />
              </ToolbarToggleItem>
            </ToolbarToggleGroup>
            <ToolbarSeparator className={separatorZone} />
            <ToolbarToggleGroup aria-label="Draw" defaultValue={[]}>
              <ToolbarToggleItem value="pencil" aria-label="Pencil">
                <Pencil strokeWidth={icon16} />
              </ToolbarToggleItem>
              <ToolbarToggleItem value="eraser" aria-label="Eraser">
                <Eraser strokeWidth={icon16} />
              </ToolbarToggleItem>
            </ToolbarToggleGroup>
            <ToolbarSeparator className={separatorZone} />
            <ToolbarButton size="icon" aria-label="Undo">
              <Undo2 strokeWidth={icon14} />
            </ToolbarButton>
          </Toolbar>
        </Spot>

        <Spot x={88} y={84} className="flex w-15 flex-col items-center gap-6">
          <ActivityRings />
          <Badge tone="destructive" emphasis="dot">
            Live
          </Badge>
        </Spot>

        <Spot x={88} y={214}>
          <DateTile />
        </Spot>

        <Spot x={171} y={84} className="flex w-33.25 flex-col gap-6">
          <div className={cn(softCard, "flex flex-col gap-1 p-3")}>
            <span className="text-caption text-muted-foreground">Uptime · 30 days</span>
            <span className="text-h4 font-semibold tracking-tight text-foreground">99.98%</span>
          </div>
          <Button shape="pill" className="w-full">
            Status page
            <ArrowUpRight strokeWidth={icon16} />
          </Button>
        </Spot>

        <Spot x={328} y={24}>
          <RequestsChart />
        </Spot>

        <Spot x={784} y={24}>
          <BoardThemeSwitch />
        </Spot>

        <Spot x={1120} y={24}>
          <ButtonGroup aria-label="Spend limit" className="w-55">
            <Select items={currencies} defaultValue="USD">
              <SelectTrigger aria-label="Currency" className="w-22 shrink-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {currencies.map((currency) => (
                  <SelectItem key={currency.value} value={currency.value}>
                    {currency.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input aria-label="Amount" inputMode="decimal" defaultValue="100.00" />
          </ButtonGroup>
        </Spot>

        <Spot x={1364} y={24}>
          <div className={cn(softCard, "flex h-47 w-13 items-center justify-center py-4")}>
            <Slider orientation="vertical" defaultValue={[60]} aria-label="Volume" className="h-39" />
          </div>
        </Spot>

        <Spot x={784} y={84}>
          <AvatarGroup aria-label="Shared with 7 people">
            <Avatar name="Ada Lovelace">
              <AvatarImage src="/avatars/ada.svg" />
              <AvatarFallback />
            </Avatar>
            <Avatar name="Alan Brooks">
              <AvatarFallback />
            </Avatar>
            <Avatar name="Grace Hopper">
              <AvatarImage src="/avatars/grace.svg" />
              <AvatarFallback />
            </Avatar>
            <Avatar name="Alan Kay">
              <AvatarImage src="/avatars/alan.svg" />
              <AvatarFallback />
            </Avatar>
            <AvatarGroupCount label="3 more people">+3</AvatarGroupCount>
          </AvatarGroup>
        </Spot>

        <Spot x={944} y={84}>
          <Button variant="accent-soft" shape="pill" size="sm" className="w-25">
            <Rocket strokeWidth={icon14} />
            Deploy
          </Button>
        </Spot>

        <Spot x={1068} y={84}>
          <NotifyCard />
        </Spot>

        <Spot x={1267} y={84}>
          <ButtonGroup aria-label="Zoom">
            <Button variant="soft" size="icon" aria-label="Zoom in">
              <ZoomIn strokeWidth={icon16} />
            </Button>
            <ButtonGroupSeparator />
            <Button variant="soft" size="icon" aria-label="Zoom out">
              <ZoomOut strokeWidth={icon16} />
            </Button>
          </ButtonGroup>
        </Spot>

        <Spot x={1267} y={144}>
          <Button variant="accent-soft" size="icon-sm" aria-label="Send">
            <Send strokeWidth={icon14} />
          </Button>
        </Spot>

        <Spot x={1267} y={200} className="flex gap-10.25">
          <Checkbox aria-label="Auto-deploy" />
          <Checkbox aria-label="Preview comments" defaultChecked />
        </Spot>

        <Spot x={1324} y={144}>
          <RadioGroup aria-label="Branch protection" defaultValue="">
            <RadioGroupItem value="on" aria-label="Protect main" />
          </RadioGroup>
        </Spot>

        <Spot x={1267} y={240}>
          <Button variant="brand-soft" shape="pill" size="sm" className="w-37.25">
            <Zap strokeWidth={icon14} />
            Upgrade plan
          </Button>
        </Spot>

        <Spot x={784} y={140}>
          <RadioGroup aria-label="Environment" defaultValue="preview" className="flex flex-row gap-6">
            <RadioGroupItem value="preview" aria-label="Preview" />
            <RadioGroupItem value="production" aria-label="Production" />
          </RadioGroup>
        </Spot>

        {[
          { x: 864, Icon: Zap },
          { x: 904, Icon: Flame },
          { x: 948, Icon: Atom },
          { x: 988, Icon: Gem },
          { x: 1028, Icon: Ghost },
        ].map(({ x, Icon }) => (
          <Spot key={x} x={x} y={140}>
            <Icon aria-hidden="true" className="size-4 text-foreground" strokeWidth={icon16} />
          </Spot>
        ))}

        <Spot x={784} y={180}>
          <ButtonGroup aria-label="Drawing tools">
            <Button variant="soft" size="icon" aria-label="Pen">
              <Pencil strokeWidth={icon16} />
            </Button>
            <ButtonGroupSeparator />
            <Button variant="soft" size="icon" aria-label="Ellipse">
              <Circle strokeWidth={icon16} />
            </Button>
            <ButtonGroupSeparator />
            <Button variant="soft" size="icon" aria-label="Text">
              <Type strokeWidth={icon16} />
            </Button>
            <ButtonGroupSeparator />
            <Button variant="soft" size="icon" aria-label="Image">
              <ImageIcon strokeWidth={icon16} />
            </Button>
            <ButtonGroupSeparator />
            <Button variant="soft" size="icon" aria-label="More tools">
              <Ellipsis strokeWidth={icon16} />
            </Button>
          </ButtonGroup>
        </Spot>

        <Spot x={992} y={180}>
          <Vote />
        </Spot>

        <Spot x={172} y={240}>
          <div className={cn(softCard, "w-61.5 p-4")}>
            <Slider defaultValue={[50]} marks={[0, 25, 50, 75, 100]}>
              <SliderLabel>Rollout</SliderLabel>
              <SliderValue />
            </Slider>
          </div>
        </Spot>

        <Spot x={442} y={240}>
          <Pagination defaultPage={2} total={3} size="sm" />
        </Spot>

        <Spot x={756} y={240}>
          <InputGroup size="sm" className="w-30.75">
            <InputGroupInput aria-label="Timeout" inputMode="numeric" defaultValue="30" />
            <InputGroupAddon align="inline-end">
              <InputGroupText className="font-mono">sec</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </Spot>

        <Spot x={903} y={240}>
          <ButtonGroup aria-label="Pages">
            <Button variant="soft" size="icon-sm" aria-label="Previous page">
              <ArrowLeft strokeWidth={icon14} />
            </Button>
            <ButtonGroupSeparator />
            <Button variant="soft" size="icon-sm" aria-label="Next page">
              <ArrowRight strokeWidth={icon14} />
            </Button>
          </ButtonGroup>
        </Spot>

        <Spot x={172} y={376}>
          <Button variant="brand-soft" shape="pill">
            <RotateCw strokeWidth={icon16} />
            Rerun
          </Button>
        </Spot>

        <Spot x={288} y={376}>
          <Select items={runtimes} defaultValue="22">
            <SelectTrigger aria-label="Runtime" className="w-48.5">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {runtimes.map((runtime) => (
                <SelectItem key={runtime.value} value={runtime.value}>
                  {runtime.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Spot>

        <Spot x={442} y={296} className="flex flex-col gap-4">
          <Switch aria-label="Analytics" defaultChecked />
          <Switch aria-label="Speed insights" />
        </Spot>

        <Spot x={506} y={296}>
          <Toolbar orientation="vertical" variant="soft" size="lg" aria-label="Map" className="p-1.5">
            <ToolbarButton size="icon" aria-label="Zoom in">
              <Plus strokeWidth={icon16} />
            </ToolbarButton>
            <ToolbarButton size="icon" aria-label="Zoom out">
              <Minus strokeWidth={icon16} />
            </ToolbarButton>
            <ToolbarSeparator className={separatorZone} />
            <ToolbarButton size="icon" aria-label="My location">
              <LocateFixed strokeWidth={icon16} />
            </ToolbarButton>
            <ToolbarToggleGroup aria-label="Panels" defaultValue={[]}>
              <ToolbarToggleItem value="layers" aria-label="Layers">
                <Layers strokeWidth={icon16} />
              </ToolbarToggleItem>
            </ToolbarToggleGroup>
          </Toolbar>
        </Spot>

        <Spot x={582} y={296}>
          <OpenMenu />
        </Spot>

        <Spot x={851} y={292}>
          <Slider defaultValue={[47]} aria-label="Traffic to the new version" className="w-74" />
        </Spot>

        <Spot x={1171} y={296}>
          <LevelMeter />
        </Spot>

        <Spot x={25} y={324}>
          <RegionCard />
        </Spot>

        <Spot x={173} y={436}>
          <Button variant="soft" size="icon-xs" aria-label="Open terminal">
            <Terminal strokeWidth={icon14} />
          </Button>
        </Spot>

        <Spot x={185} y={488} className="flex">
          <Checkbox aria-label="Select all logs" indeterminate />
        </Spot>

        <Spot x={225} y={436}>
          <TokensChart />
        </Spot>

        <Spot x={582} y={464}>
          <PasswordInput size="sm" aria-label="API key" defaultValue="sk-yolk-demo" className="w-47.25" />
        </Spot>

        <Spot x={795} y={464}>
          <Button variant="accent-soft" size="icon-sm" aria-label="Ask the agent">
            <Bot strokeWidth={icon14} />
          </Button>
        </Spot>

        <Spot x={851} y={328}>
          <RangeCalendar />
        </Spot>

        {[
          { y: 328, Icon: Sparkles },
          { y: 370, Icon: Rocket },
          { y: 411, Icon: Orbit },
          { y: 452, Icon: Fingerprint },
        ].map(({ y, Icon }) => (
          <Spot key={y} x={1131} y={y}>
            <Icon aria-hidden="true" className="size-4 text-foreground" strokeWidth={icon16} />
          </Spot>
        ))}

        <Spot x={24} y={508}>
          <Button variant="accent-soft" shape="pill" size="lg" className="w-28.25">
            <UserPlus strokeWidth={icon16} />
            Invite
          </Button>
        </Spot>

        <Spot x={161} y={528}>
          <Switch aria-label="Two-factor sign-in" defaultChecked />
        </Spot>

        <Spot x={506} y={520}>
          <Button variant="soft" size="icon" aria-label="Branches">
            <GitBranch strokeWidth={icon16} />
          </Button>
        </Spot>

        <Spot x={566} y={520}>
          <Button>
            Review
            <ChevronRight strokeWidth={icon16} />
          </Button>
        </Spot>

        <Spot x={687} y={520}>
          <Quantity />
        </Spot>

        <Spot x={1131} y={492}>
          <SegmentedControl defaultValue="list" aria-label="View">
            <SegmentedControlItem value="list" aria-label="List">
              <LayoutList strokeWidth={icon16} />
            </SegmentedControlItem>
            <SegmentedControlItem value="grid" aria-label="Grid">
              <LayoutGrid strokeWidth={icon16} />
            </SegmentedControlItem>
          </SegmentedControl>
        </Spot>

        <Spot x={1227} y={492} className="flex w-47.25 gap-6">
          <Button shape="pill" size="icon" aria-label="Send prompt">
            <ArrowUp strokeWidth={icon16} />
          </Button>
          <Button variant="soft" size="icon" aria-label="Save">
            <Bookmark strokeWidth={icon16} />
          </Button>
          <Button className="flex-1">Share</Button>
        </Spot>

        <Spot x={24} y={572}>
          <Toolbar variant="soft" aria-label="Text formatting">
            <ToolbarToggleGroup multiple aria-label="Style" defaultValue={["bold"]}>
              <ToolbarToggleItem value="bold" aria-label="Bold">
                <Bold strokeWidth={icon16} />
              </ToolbarToggleItem>
              <ToolbarToggleItem value="italic" aria-label="Italic">
                <Italic strokeWidth={icon16} />
              </ToolbarToggleItem>
              <ToolbarToggleItem value="underline" aria-label="Underline">
                <Underline strokeWidth={icon16} />
              </ToolbarToggleItem>
            </ToolbarToggleGroup>
            <ToolbarSeparator />
            <ToolbarButton size="icon" aria-label="Insert link">
              <Link strokeWidth={icon16} />
            </ToolbarButton>
          </Toolbar>
        </Spot>

        <Spot x={506} y={580}>
          <AddressField />
        </Spot>

        <Spot x={1131} y={552}>
          <div className={cn(softCard, "w-71.25 p-4")}>
            <Progress value={56}>
              <ProgressLabel>Build progress</ProgressLabel>
              <ProgressValue />
            </Progress>
          </div>
        </Spot>
      </div>
    </div>
  )
}
