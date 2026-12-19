"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import {
  DayPicker,
  defaultDateLib,
  labelDayButton,
  type Locale,
  type ChevronProps,
  type DayButtonProps,
  type DayProps,
  type PreviousMonthButtonProps,
  type RootProps,
  type WeekNumberProps,
} from "react-day-picker"

import { buttonVariants, type ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// the line at 1.5px for the size drawn: 2.25 at 16px, 2.571 at 14, 3 at 12.

/**
 * The arrows and the dropdown's chevron, inlined so the file installs with no icon
 * package. Under dir="rtl" the arrows in the nav bar are mirrored here, since that
 * bar always asks for "left" then "right"; with navLayout="around" react-day-picker
 * turns them round itself, and those sit outside the nav, so nothing flips twice.
 */
const chevronPaths = {
  left: "m15 18-6-6 6-6",
  right: "m9 18 6-6-6-6",
  down: "m6 9 6 6 6-6",
  up: "m18 15-6-6-6 6",
} as const

function CalendarChevron({ className, orientation = "left", size, disabled, ...props }: ChevronProps) {
  void size // always 16px, as every icon in the library
  void disabled // the arrow's button says it
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-4 [nav_&]:rtl:-scale-x-100", className)}
      {...props}
    >
      <path d={chevronPaths[orientation]} />
    </svg>
  )
}

/**
 * Previous and next month. react-day-picker drops an unavailable arrow from the Tab
 * order (tabIndex -1); ours stays where it was, aria-disabled and faded, so focus is
 * never lost when the last month is reached (the Pagination rule). Its click is
 * already ignored there.
 */
function CalendarNavButton({ tabIndex, ...props }: PreviousMonthButtonProps) {
  void tabIndex // dropped: the arrow stays in the Tab order
  return <button {...props} />
}

/** When the calendar was first drawn, and its id: see useDrawn. */
const DrawnAt = React.createContext<{ id: string; at: string } | null>(null)

function CalendarRoot({ className, rootRef, ...props }: RootProps) {
  const drawn = React.useContext(DrawnAt)
  return (
    <div
      data-slot="calendar"
      {...(drawn ? { "data-calendar-id": drawn.id, "data-calendar-drawn": drawn.at } : {})}
      ref={rootRef}
      className={className}
      {...props}
    />
  )
}

/**
 * The grid cell. It carries the range band: a day inside the range is an --accent
 * cell, the two ends paint half of it behind their rounded --primary button, so the
 * band runs flat into them. The band is cut square at the end of a row and starts again on the next one.
 */
function CalendarDay({ day, modifiers, className, ...props }: DayProps) {
  void day // taken off the props so it never reaches the DOM
  const start = Boolean(modifiers.range_start)
  const end = Boolean(modifiers.range_end)
  const middle = Boolean(modifiers.range_middle)
  return (
    <td
      {...props}
      {...(start && !end ? { "data-range-start": "" } : {})}
      {...(end && !start ? { "data-range-end": "" } : {})}
      {...(middle ? { "data-range-middle": "" } : {})}
      className={cn(
        "relative size-(--cell-size) p-0 text-center select-none",
        "data-range-middle:bg-accent",
        // The half band behind each end, towards the range. A start at the row's end
        // (or an end at its start) has nothing to join, so it draws none.
        "data-range-start:bg-linear-to-r data-range-start:rtl:bg-linear-to-l",
        "data-range-end:bg-linear-to-l data-range-end:rtl:bg-linear-to-r",
        "data-range-start:from-transparent data-range-start:from-50% data-range-start:to-accent data-range-start:to-50%",
        "data-range-end:from-transparent data-range-end:from-50% data-range-end:to-accent data-range-end:to-50%",
        "data-range-start:last:bg-none data-range-end:first:bg-none [[data-week-number]+&]:data-range-end:bg-none",
        // Windows High Contrast: the picked days carry the system highlight themselves.
        "forced-colors:bg-none",
        // A calendar without a mode shows days as text: today keeps its fill there too.
        "data-today:not-has-[button]:rounded-lg data-today:not-has-[button]:bg-accent",
        "text-body-sm leading-(--cell-size) not-has-[button]:text-foreground",
        className,
      )}
    />
  )
}

/**
 * A day. 32px rounded square (A); today the grey --accent fill (D); picked --primary
 * (G). The data attributes are shadcn's, so styles written for its calendar apply.
 */
function CalendarDayButton({
  day,
  modifiers,
  className,
  locale,
  ...props
}: DayButtonProps & {
  /** Accepted for shadcn's signature (it writes data-day in the locale); ours is always the ISO date. */
  locale?: Partial<Locale>
}) {
  void locale
  const ref = React.useRef<HTMLButtonElement>(null)
  // react-day-picker moves focus with the arrow keys by marking the day; its own
  // button focuses itself the same way.
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  const inRange = modifiers.range_start || modifiers.range_end || modifiers.range_middle
  const attributes: Record<string, string> = {}
  if (modifiers.selected) attributes["data-selected"] = ""
  if (modifiers.selected && !inRange) attributes["data-selected-single"] = "true"
  if (modifiers.range_start) attributes["data-range-start"] = "true"
  if (modifiers.range_end) attributes["data-range-end"] = "true"
  if (modifiers.range_middle && !modifiers.range_start && !modifiers.range_end) attributes["data-range-middle"] = "true"
  if (modifiers.today) attributes["data-today"] = ""
  if (day.outside) attributes["data-outside"] = ""

  return (
    <button
      ref={ref}
      data-slot="calendar-day"
      data-day={day.isoDate}
      {...attributes}
      className={cn(
        "relative flex size-(--cell-size) cursor-pointer items-center justify-center rounded-lg font-sans text-body-sm text-foreground tabular-nums",
        "outline-none focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        // Hover and press. In Windows High Contrast a picked day keeps its own colours
        // (forced-color-adjust-none), so every hover fill is not-forced-colors: these
        // selectors outrank the Highlight rule below and would paint over it.
        "not-forced-colors:not-data-selected:not-disabled:not-aria-disabled:hover:bg-accent not-forced-colors:not-data-selected:not-disabled:not-aria-disabled:active:bg-accent-active",
        "data-outside:text-muted-foreground",
        // D: today is the hover fill, at full strength.
        // Hovered, it goes a step darker, so the pointer still shows on it.
        "data-today:not-data-selected:bg-accent data-today:not-data-selected:text-accent-foreground",
        "not-forced-colors:data-today:not-data-selected:not-disabled:not-aria-disabled:hover:bg-accent-active",
        // G: the picked day, and both ends of a range.
        "data-selected-single:bg-primary data-selected-single:text-primary-foreground",
        "data-range-start:bg-primary data-range-start:text-primary-foreground data-range-end:bg-primary data-range-end:text-primary-foreground",
        "not-forced-colors:[&:is([data-selected-single],[data-range-start],[data-range-end])]:not-disabled:not-aria-disabled:hover:bg-primary-hover",
        "not-forced-colors:[&:is([data-selected-single],[data-range-start],[data-range-end])]:not-disabled:not-aria-disabled:active:bg-primary-active",
        // The days between: the cell under them is the band, they are square on it.
        "data-range-middle:rounded-none data-range-middle:focus-visible:rounded-lg data-range-middle:text-accent-foreground not-forced-colors:data-range-middle:not-disabled:not-aria-disabled:hover:bg-accent-active",
        // Unavailable: a disabled day is native (react-day-picker skips it with the
        // arrow keys); the one that holds focus is aria-disabled instead.
        "disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
        // Windows High Contrast drops fills: the picked days take the system
        // highlight, today an outline, unavailable days GrayText without the fade.
        "forced-colors:data-selected:bg-[Highlight] forced-colors:data-selected:text-[HighlightText] forced-colors:data-selected:forced-color-adjust-none",
        "forced-colors:data-today:not-data-selected:border forced-colors:data-today:not-data-selected:border-[CanvasText]",
        "forced-colors:disabled:text-[GrayText] forced-colors:disabled:opacity-100 forced-colors:aria-disabled:text-[GrayText] forced-colors:aria-disabled:opacity-100",
        className,
      )}
      {...props}
    />
  )
}

function CalendarWeekNumber({ week, children, className, ...props }: WeekNumberProps) {
  void week // taken off the props so it never reaches the DOM
  return (
    <th
      data-week-number=""
      className={cn("flex size-(--cell-size) items-center justify-center p-0 font-normal", className)}
      {...props}
    >
      {children}
    </th>
  )
}

/** True once the page has hydrated: false on the server and in the first client render. */
const subscribeNever = () => () => {}
function useHydrated() {
  return React.useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  )
}

/** The browser's (or the server's) calendar day, "2026-11-30", in its own time zone. */
const todayKey = (now = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`

/** A day key as a Date at local midnight. */
const fromKey = (key: string) => {
  const [year, month, date] = key.split("-").map(Number)
  return new Date(year, month - 1, date)
}

/**
 * When the calendar was first drawn: the moment and that day in the drawing machine's
 * own time zone. On the server they are written into the HTML; while the page hydrates
 * they are read back from there, so the browser draws the same day as the server did,
 * even on a page built days before (a prerendered page keeps its build day) or in
 * another time zone. A calendar first drawn in the browser finds nothing to read and
 * takes the browser's clock.
 */
function useDrawn(id: string) {
  const [drawn] = React.useState(() => {
    if (typeof document !== "undefined") {
      const root = Array.from(document.querySelectorAll("[data-calendar-drawn]")).find(
        (element) => element.getAttribute("data-calendar-id") === id,
      )
      const value = root?.getAttribute("data-calendar-drawn")
      if (value) return value
    }
    const now = new Date()
    return `${now.toISOString()} ${todayKey(now)}`
  })
  const [at, day] = drawn.split(" ")
  return { value: drawn, at, day }
}

/**
 * Today in the browser, at local midnight; null on the server and while the page
 * hydrates. For a page's own state that starts on today (a picked day, days before it
 * disabled): the server's day differs from the visitor's on a page built earlier or in
 * another time zone, and the HTML would not match. Until it is known, leave it out.
 */
function useToday(): Date | null {
  const key = React.useSyncExternalStore(subscribeNever, todayKey, () => null)
  return React.useMemo(() => (key ? fromKey(key) : null), [key])
}

type CalendarProps = React.ComponentProps<typeof DayPicker> & {
  /** The arrows' Button variant (`ghost` by default), as shadcn's `buttonVariant`. */
  buttonVariant?: ButtonProps["variant"]
}

/**
 * A day's name for a screen reader, with the day written as on the button: "Thursday,
 * November 19, 2026", not date-fns's "November 19th". The visible "19" is then a word of
 * the name, so voice control finds it ("click 19", WCAG 2.5.3). Only a day written
 * with letters changes (English "19th"); every other word stays the locale's.
 */
function withCardinalDay(label: string, date: Date, dateLib = defaultDateLib) {
  const ordinal = dateLib.format(date, "do")
  const cardinal = dateLib.format(date, "d")
  // Letters after the digit ("19th"); punctuation such as German's "19." stays.
  const spelled = /\p{L}/u.test(ordinal.replace(cardinal, ""))
  return spelled && label.includes(ordinal) ? label.replace(ordinal, cardinal) : label
}

/**
 * A month of days to pick a date, several dates or a range: react-day-picker with
 * shadcn's parts and props, in our sizes. Every DayPicker prop passes through
 * (mode, selected, onSelect, disabled, locale, numberOfMonths, captionLayout…).
 */
function Calendar({
  className,
  classNames,
  showOutsideDays = false,
  captionLayout = "label",
  buttonVariant = "ghost",
  formatters,
  components,
  dir,
  timeZone,
  labels,
  ...props
}: CalendarProps) {
  // Arrow keys and the arrows follow Base UI's DirectionProvider, as every other
  // control; react-day-picker reads only its own dir prop.
  const direction = useDirection()
  const resolvedDir = dir ?? (direction === "rtl" ? "rtl" : undefined)
  // Until the page has hydrated the calendar draws what the server drew: the server's
  // day (read back from the HTML) is today and gives the month. Then, if the visitor's
  // day is another one (a page built earlier, another time zone), it draws itself again
  // from the start on the visitor's day. Otherwise the HTML did not match: React rebuilt
  // the whole page, or kept the server's day marked as today. Each side counts in its
  // own time zone, so a date a page writes as new Date(2026, 11) is the same month on
  // both. With a page's own timeZone, the server's moment is today in that zone, and
  // the calendar always starts again once hydrated (react-day-picker picks its month
  // again only when the time zone changes, and that one never does).
  const hydrated = useHydrated()
  const id = React.useId()
  const drawn = useDrawn(id)
  const serverToday = timeZone ? new Date(drawn.at) : fromKey(drawn.day)
  const startAgain = hydrated && (Boolean(timeZone) || drawn.day !== todayKey())
  const drawnContext = React.useMemo(() => ({ id, at: drawn.value }), [id, drawn.value])
  // The day's name: a page's own labelDayButton as it is; otherwise the locale's (or
  // react-day-picker's English) with the day written as on the button.
  const localeDayLabel = props.locale?.labels?.labelDayButton
  const dayLabel: typeof labelDayButton = (date, modifiers, options, dateLib) => {
    const label =
      typeof localeDayLabel === "function"
        ? localeDayLabel(date, modifiers, options, dateLib)
        : typeof localeDayLabel === "string"
          ? localeDayLabel
          : labelDayButton(date, modifiers, options, dateLib)
    return withCardinalDay(label, date, dateLib)
  }
  const navButton = cn(
    buttonVariants({ variant: buttonVariant, size: "icon-sm" }),
    "select-none",
  )

  return (
    <DrawnAt.Provider value={drawnContext}>
      <DayPicker
        key={startAgain ? "browser" : "server"}
        today={hydrated ? undefined : serverToday}
        showOutsideDays={showOutsideDays}
        captionLayout={captionLayout}
        dir={resolvedDir}
        timeZone={timeZone}
        className={cn("group/calendar w-fit p-3 [--cell-size:--spacing(8)]", className)}
        formatters={{
          // Short month names ("Sep") in the calendar's locale, through date-fns: the
          // browser's toLocaleString (shadcn's) wrote "Sept" in an en-GB or bg browser
          // against the server's "Sep", and the page re-rendered (hydration mismatch).
          formatMonthDropdown: (month, dateLib = defaultDateLib) => dateLib.format(month, "LLL"),
          ...formatters,
        }}
        classNames={{
          months: "relative flex flex-col gap-4 md:flex-row",
          month: "flex w-full flex-col gap-2",
          nav: "absolute inset-x-0 top-0 flex items-center justify-between",
          button_previous: navButton,
          button_next: navButton,
          month_caption: "flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)",
          caption_label: cn(
            "text-label text-foreground select-none",
            captionLayout !== "label" &&
              "flex h-7 items-center gap-1 rounded-lg ps-2 pe-1.5 [&>svg]:size-3.5 [&>svg]:[stroke-width:2.571] [&>svg]:text-muted-foreground",
          ),
          dropdowns: "flex h-(--cell-size) w-full items-center justify-center gap-1.5",
          dropdown_root:
            "relative rounded-lg inset-ring inset-ring-border has-focus-visible:outline-2 has-focus-visible:outline-solid has-focus-visible:outline-offset-2 has-focus-visible:outline-ring forced-colors:border forced-colors:border-[ButtonBorder]",
          dropdown: "absolute inset-0 cursor-pointer bg-popover opacity-0",
          month_grid: "w-full border-collapse",
          weekdays: "flex",
          weekday: "w-(--cell-size) p-0 text-caption font-normal text-muted-foreground select-none",
          week: "mt-2 flex w-full",
          week_number_header: "w-(--cell-size) p-0 select-none",
          week_number: "text-caption text-muted-foreground select-none",
          hidden: "invisible",
          ...classNames,
        }}
        labels={{ ...labels, labelDayButton: labels?.labelDayButton ?? dayLabel }}
        components={{
          Root: CalendarRoot,
          Chevron: CalendarChevron,
          Day: CalendarDay,
          DayButton: CalendarDayButton,
          PreviousMonthButton: CalendarNavButton,
          NextMonthButton: CalendarNavButton,
          WeekNumber: CalendarWeekNumber,
          ...components,
        }}
        {...props}
      />
    </DrawnAt.Provider>
  )
}

export { Calendar, CalendarDayButton, useToday }
export type { CalendarProps }
