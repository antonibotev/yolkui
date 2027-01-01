"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { createChangeEventDetails } from "@base-ui/react/internals/createBaseUIEventDetails"
import { REASONS } from "@base-ui/react/internals/reasons"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { DateInput, type DateInputChangeDetails, type DateInputProps } from "@/components/ui/date-input"
import { InputGroupAddon, InputGroupButton } from "@/components/ui/input-group"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// the line at 1.5px for the size drawn: 2.25 at 16px, 2.571 at 14, 3 at 12.
function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 2v3" />
      <path d="M16 2v3" />
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18" />
    </svg>
  )
}

function ClearIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  )
}

const pad = (value: number) => String(value).padStart(2, "0")
/** A calendar day as the field writes it: "2026-11-02", in the visitor's own time zone. */
const toIso = (date: Date) => `${String(date.getFullYear()).padStart(4, "0")}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
/** The day an ISO date names, as the calendar reads it: local midnight, with no time zone to shift it. */
function toDate(value: string | null | undefined) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? "")
  if (!match) return undefined
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  // Years below 100 would land in the 1900s.
  date.setFullYear(Number(match[1]))
  return date.getDate() === Number(match[3]) ? date : undefined
}

/** The days a range holds, both ends counted: "2026-11-02" to "2026-11-04" is 3. */
const daysIn = (first: string, last: string) => Math.round((Date.parse(`${last}T00:00:00Z`) - Date.parse(`${first}T00:00:00Z`)) / 86_400_000) + 1

type CalendarProps = React.ComponentProps<typeof Calendar>

/** The days the calendar refuses: the ones the field would hold invalid, and the calendar's own. */
function refusedDays(min: string | undefined, max: string | undefined, unavailable: DateInputProps["unavailable"], own: CalendarProps["disabled"]) {
  const [earliest, latest] = [toDate(min), toDate(max)]
  const refused: NonNullable<CalendarProps["disabled"]> = [
    ...(earliest ? [{ before: earliest }] : []),
    ...(latest ? [{ after: latest }] : []),
    ...(unavailable ? [(date: Date) => unavailable(toIso(date))] : []),
    ...(own ? [own].flat() : []),
  ]
  return refused.length ? refused : undefined
}

/** The month an empty field opens on: today's, or the nearest that min and max leave open. */
function openMonth(min: string | undefined, max: string | undefined) {
  const [earliest, latest, today] = [toDate(min), toDate(max), new Date()]
  if (latest && toIso(today) > toIso(latest)) return latest
  if (earliest && toIso(today) < toIso(earliest)) return earliest
  return undefined
}

/** The calendar focuses a day itself. With no day to pick in the month, focus goes to the popup's first control, never outside it. */
const focusInside = (popup: HTMLElement | null) => !popup?.contains(popup.ownerDocument.activeElement)

type FieldButtonsProps = {
  id: string
  name: string
  labelledBy?: string
  label?: string
  disabled: boolean
  readOnly: boolean
  /** The clear button's name, when the field has one. */
  clearName?: string
  /** Whether there is a date to clear. Without one the button keeps its room and hides, so the field keeps its width. */
  filled?: boolean
  onClear?: (event: React.MouseEvent) => void
}

/** The buttons at the field's end: one that clears the date, when asked for, and the one that opens the calendar. */
function FieldButtons({ id, name, labelledBy, label, disabled, readOnly, clearName, filled, onClear }: FieldButtonsProps) {
  return (
    <InputGroupAddon align="inline-end" className="yk-date-picker-field-buttons-input-group-addon">
      {clearName && !disabled && !readOnly ? (
        <InputGroupButton
          id={`${id}-clear`}
          data-date-picker-clear=""
          aria-label={label ? `${clearName}, ${label}` : clearName}
          aria-labelledby={labelledBy ? `${id}-clear ${labelledBy}` : undefined}
          className={filled ? undefined : "invisible"}
          onClick={onClear}
        >
          <ClearIcon />
        </InputGroupButton>
      ) : null}
      <PopoverTrigger
        render={
          <InputGroupButton
            id={id}
            data-date-picker-trigger=""
            // The button says what it does and which date it is for: "Choose a date, Start date".
            aria-label={label ? `${name}, ${label}` : name}
            aria-labelledby={labelledBy ? `${id} ${labelledBy}` : undefined}
            // A field nobody can change has no calendar to open, and a disabled one leaves the Tab order whole.
            disabled={disabled || readOnly}
            tabIndex={disabled ? -1 : undefined}
          />
        }
      >
        <CalendarIcon />
      </PopoverTrigger>
    </InputGroupAddon>
  )
}

/** A date, or a pair of dates, under a name: "Last 7 days". */
export type DatePreset<Value> = { label: string; value: Value }

type PresetsProps<Value> = {
  presets: DatePreset<Value>[]
  name: string
  isCurrent: (value: Value) => boolean
  isRefused: (value: Value) => boolean
  onPick: (value: Value, event: React.MouseEvent) => void
}

/** The presets: a column before the months, and a row above them where the popup is narrow. */
function Presets<Value>({ presets, name, isCurrent, isRefused, onPick }: PresetsProps<Value>) {
  return (
    <div role="group" aria-label={name} data-slot="date-picker-presets" className="flex flex-wrap yk-date-picker-presets">
      {presets.map((preset) => (
        <Button
          key={preset.label}
          variant="ghost"
          size="sm"
          aria-pressed={isCurrent(preset.value)}
          // A preset whose dates the field would refuse is off.
          disabled={isRefused(preset.value)}
          className="justify-start yk-date-picker-presets-button"
          onClick={(event) => onPick(preset.value, event)}
        >
          {preset.label}
        </Button>
      ))}
    </div>
  )
}

export interface DatePickerProps extends Omit<DateInputProps, "trailing" | "messages" | "nested"> {
  /** Whether the calendar shows. Pass it with `onOpenChange` to control it. */
  open?: boolean
  /** Whether the calendar shows at first. */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Whether picking a day closes the calendar. True by default. */
  closeOnSelect?: boolean
  /** Shows a button in the field that empties it, while it holds a date. */
  clearable?: boolean
  /** Dates to pick by name, listed beside the month: `[{ label: "Today", value: "2026-11-02" }]`. */
  presets?: DatePreset<string>[]
  /**
   * Props for the Calendar inside: `locale` (a date-fns locale, for its month and day
   * names), `captionLayout="dropdown"`, `showOutsideDays`, `startMonth`, `endMonth`.
   */
  calendar?: Omit<CalendarProps, "mode" | "selected" | "onSelect" | "required">
  /** The words it uses, to translate. */
  messages?: DateInputProps["messages"] & {
    /** The name of the button that opens the calendar, and of the calendar's dialog. */
    open?: string
    /** The name of the button that empties the field. */
    clear?: string
    /** The name of the list of presets. */
    presets?: string
  }
}

/**
 * A date to type or to pick: a DateInput with a button that opens a Calendar in a
 * Popover. Both write the same value, an ISO date such as "2026-11-02".
 *
 *   <Field>
 *     <FieldLabel>Start date</FieldLabel>
 *     <DatePicker name="start" />
 *   </Field>
 */
function DatePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  closeOnSelect = true,
  clearable = false,
  presets,
  calendar,
  messages,
  granularity = "day",
  min,
  max,
  unavailable,
  onKeyDown,
  ref,
  ...props
}: DatePickerProps) {
  const controlled = valueProp !== undefined
  const [inner, setInner] = React.useState(defaultValue)
  const value = controlled ? valueProp : inner

  const [innerOpen, setInnerOpen] = React.useState(defaultOpen)
  const open = openProp ?? innerOpen
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInnerOpen(next)
    onOpenChange?.(next)
  }

  const field = React.useRef<HTMLDivElement | null>(null)
  const popup = React.useRef<HTMLDivElement | null>(null)
  const mergedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      field.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node
    },
    [ref],
  )
  const triggerId = React.useId()
  const { open: openWord, clear: clearWord, presets: presetsWord, ...dateWords } = messages ?? {}
  const openLabel = openWord ?? "Choose a date"

  function change(next: string | null, details: DateInputChangeDetails) {
    onValueChange?.(next, details)
    if (!details.isCanceled && !controlled) setInner(next)
    return !details.isCanceled
  }

  const selected = toDate(value)
  // A date with a time keeps its time when the day changes, and starts its day otherwise.
  const withTime = (day: string) => (granularity === "day" ? day : `${day}T${value?.split("T")[1] ?? "00:00"}`)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <DateInput
        {...props}
        ref={mergedRef}
        value={value}
        defaultValue={defaultValue}
        onValueChange={change}
        granularity={granularity}
        min={min}
        max={max}
        unavailable={unavailable}
        messages={dateWords}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          // The key a combobox opens its popup with.
          if (event.altKey && event.key === "ArrowDown" && !props.disabled && !props.readOnly) {
            event.preventDefault()
            setOpen(true)
          }
        }}
        trailing={({ labelledBy, label, disabled, readOnly }) => (
          <FieldButtons
            id={triggerId}
            name={openLabel}
            labelledBy={labelledBy}
            label={label}
            disabled={disabled}
            readOnly={readOnly}
            clearName={clearable ? (clearWord ?? "Clear") : undefined}
            filled={value !== null}
            onClear={(event) => {
              // The field is empty and ready for a new date.
              if (change(null, createChangeEventDetails(REASONS.clearPress, event.nativeEvent))) field.current?.querySelector<HTMLInputElement>("input[data-type]")?.focus()
            }}
          />
        )}
      />
      {/* The calendar hangs from the field's start, not from the small button, and has 12 of padding of its own.
          Focus starts on the picked day, today or the first day open to a pick, not on the month's first arrow. */}
      <PopoverContent anchor={field} align="start" className="w-auto yk-date-picker-popover-content" aria-label={openLabel} initialFocus={() => focusInside(popup.current)} ref={popup}>
        <div className="flex flex-col md:flex-row">
          {presets?.length ? (
            <Presets
              presets={presets}
              name={presetsWord ?? "Presets"}
              isCurrent={(preset) => preset.slice(0, 10) === value?.slice(0, 10)}
              isRefused={(preset) => {
                const date = preset.slice(0, 10)
                return (min !== undefined && date < min.slice(0, 10)) || (max !== undefined && date > max.slice(0, 10)) || Boolean(unavailable?.(date))
              }}
              onPick={(preset, event) => {
                if (change(withTime(preset.slice(0, 10)), createChangeEventDetails(REASONS.itemPress, event.nativeEvent)) && closeOnSelect) setOpen(false)
              }}
            />
          ) : null}
          <Calendar
            autoFocus
            defaultMonth={selected ?? openMonth(min, max)}
            {...calendar}
            mode="single"
            required
            selected={selected}
            disabled={refusedDays(min, max, unavailable, calendar?.disabled)}
            onSelect={(day, _triggerDate, _modifiers, event) => {
                const kept = change(withTime(toIso(day)), createChangeEventDetails(REASONS.itemPress, event.nativeEvent))
              if (kept && closeOnSelect) setOpen(false)
            }}
          />
        </div>
      </PopoverContent>
    </Popover>
  )
}

/** A range of dates: its start and its end, each as "2026-11-02", or `null` while it is missing. */
export type DateRange = [start: string | null, end: string | null]
const noRange: DateRange = [null, null]

export interface DateRangePickerProps
  extends Omit<DateInputProps, "value" | "defaultValue" | "onValueChange" | "granularity" | "hourCycle" | "name" | "trailing" | "messages" | "nested" | "onProblemChange"> {
  /** The two dates, start then end: `["2026-11-02", "2026-11-09"]`. `null` stands for a missing one. */
  value?: DateRange
  /** The dates it starts with, and goes back to when its form resets. */
  defaultValue?: DateRange
  /** Runs when either date changes, typed or picked. `eventDetails.cancel()` keeps the dates. */
  onValueChange?: (value: DateRange, eventDetails: DateInputChangeDetails) => void
  /** The fewest days a range may hold, counting both ends: 2 is one night. A shorter one is invalid. */
  minDays?: number
  /** The most days a range may hold, counting both ends. A longer one is invalid. */
  maxDays?: number
  /** The name the start date submits under. */
  startName?: string
  /** The name the end date submits under. */
  endName?: string
  /** Whether the calendar shows. Pass it with `onOpenChange` to control it. */
  open?: boolean
  /** Whether the calendar shows at first. */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Whether picking the second day closes the calendar. True by default. */
  closeOnSelect?: boolean
  /** Shows a button in the field that empties both dates, while it holds one. */
  clearable?: boolean
  /** Ranges to pick by name, listed beside the months: `[{ label: "Last 7 days", value: ["2026-11-02", "2026-11-08"] }]`. */
  presets?: DatePreset<DateRange>[]
  /** Props for the Calendar inside: `numberOfMonths` (two by default), `locale`, `captionLayout="dropdown"`, `showOutsideDays`. */
  calendar?: Omit<CalendarProps, "mode" | "selected" | "onSelect" | "required">
  /** The words it uses, to translate. */
  messages?: Omit<NonNullable<DateInputProps["messages"]>, "date"> & {
    /** The name of the button that opens the calendar, and of the calendar's dialog. */
    open?: string
    /** What a screen reader says with each part of the first date: "Start date". */
    start?: string
    /** The same for the second date: "End date". */
    end?: string
    /** The error for an end date earlier than the start. */
    order?: string
    /** The error for one date without the other. */
    both?: string
    /** The error for a range shorter than `minDays`. */
    tooShort?: string
    /** The error for a range longer than `maxDays`. */
    tooLong?: string
    /** The name of the button that empties the field. */
    clear?: string
    /** The name of the list of presets. */
    presets?: string
  }
}

/**
 * Two dates to type or to pick in one field: a start, an end and a button that opens a
 * Calendar on two months. Its value is the pair, `["2026-11-02", "2026-11-09"]`.
 *
 *   <Field>
 *     <FieldLabel>Stay</FieldLabel>
 *     <DateRangePicker startName="checkIn" endName="checkOut" />
 *   </Field>
 */
function DateRangePicker({
  value: valueProp,
  defaultValue = noRange,
  onValueChange,
  startName,
  endName,
  minDays,
  maxDays,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  closeOnSelect = true,
  clearable = false,
  presets,
  calendar,
  messages,
  min,
  max,
  unavailable,
  locale,
  required,
  form,
  error,
  onKeyDown,
  ref,
  ...props
}: DateRangePickerProps) {
  const controlled = valueProp !== undefined
  const [inner, setInner] = React.useState(defaultValue)
  const [start, end] = controlled ? valueProp : inner
  // Both dates can change in one go (a form reset), so the second change reads what the first one wrote.
  const live = React.useRef<DateRange>([start, end])
  React.useLayoutEffect(() => {
    live.current = [start, end]
  })

  // A range in the making: the day it started on, and the day under the pointer or the
  // focus, which previews its end. The dates change on the second pick.
  const [anchor, setAnchor] = React.useState<string | null>(null)
  const [preview, setPreview] = React.useState<string | null>(null)
  const [innerOpen, setInnerOpen] = React.useState(defaultOpen)
  const open = openProp ?? innerOpen
  const setOpen = (next: boolean, details?: { reason?: string; cancel?: () => void }) => {
    // Escape drops a range half picked first, and closes the calendar the next time.
    if (!next && anchor !== null && details?.reason === REASONS.escapeKey) {
      details.cancel?.()
      setAnchor(null)
      return
    }
    setAnchor(null)
    setPreview(null)
    if (openProp === undefined) setInnerOpen(next)
    onOpenChange?.(next)
  }

  const field = React.useRef<HTMLDivElement | null>(null)
  const popup = React.useRef<HTMLDivElement | null>(null)
  const mergedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      field.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node
    },
    [ref],
  )
  const triggerId = React.useId()
  const { open: openWord, start: startWord, end: endWord, order: orderWord, both: bothWord, tooShort, tooLong, clear: clearWord, presets: presetsWord, ...dateWords } = messages ?? {}
  const openLabel = openWord ?? "Choose dates"

  function change(next: DateRange, details: DateInputChangeDetails) {
    onValueChange?.(next, details)
    if (details.isCanceled) return false
    live.current = next
    if (!controlled) setInner(next)
    return true
  }

  // Clearing starts both dates afresh, so digits typed halfway into either go too.
  const [cleared, setCleared] = React.useState(0)

  // What is wrong with the pair, or with the end date alone, shows as the one field's error.
  const [endProblem, setEndProblem] = React.useState("")
  const pairProblem =
    start !== null && end !== null && end < start
      ? (orderWord ?? "The end date is before the start date.")
      : endProblem || ((start === null) !== (end === null) ? (bothWord ?? "Enter both dates.") : "")

  /** True when a day between the two is one `unavailable` refuses: a range holds every day in it. */
  const spansUnavailable = (first: string, last: string) => {
    if (!unavailable) return false
    const day = toDate(first)
    const stop = toDate(last)
    if (!day || !stop) return false
    for (let guard = 0; day < stop && guard < 3660; guard++) {
      day.setDate(day.getDate() + 1)
      if (day < stop && unavailable(toIso(day))) return true
    }
    return false
  }
  const spanProblem = start !== null && end !== null && start < end && spansUnavailable(start, end) ? (messages?.unavailable ?? "This date isn't available.") : ""

  // An end typed before the start is no range to draw: the calendar marks the start alone.
  const typed = end !== null && start !== null && end < start ? ([start, null] as const) : ([start, end] as const)
  /** What is wrong with the length of a range between two days, in words, or "". */
  const lengthProblem = (first: string, last: string) => {
    const days = daysIn(first, last)
    if (minDays !== undefined && days < minDays) return tooShort ?? `Choose at least ${minDays} days.`
    if (maxDays !== undefined && days > maxDays) return tooLong ?? `Choose at most ${maxDays} days.`
    return ""
  }
  const sizeProblem = start !== null && end !== null && start <= end ? lengthProblem(start, end) : ""
  // While a range is in the making, the days that cannot end it are off.
  const cannotEnd = anchor === null || (minDays === undefined && maxDays === undefined) ? undefined : (date: Date) => toIso(date) !== anchor && lengthProblem(...([anchor, toIso(date)].sort() as [string, string])) !== ""

  const drawn = anchor === null ? typed : [anchor, preview ?? anchor].sort()
  const [from, to] = [toDate(drawn[0]), toDate(drawn[1])]

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <DateInput
        key={cleared}
        {...props}
        ref={mergedRef}
        value={start}
        defaultValue={defaultValue[0]}
        onValueChange={(next, details) => change([next, live.current[1]], details)}
        name={startName}
        form={form}
        min={min}
        max={max}
        unavailable={unavailable}
        locale={locale}
        required={required}
        error={error || pairProblem || spanProblem || sizeProblem || undefined}
        messages={{ ...dateWords, date: startWord ?? "Start date" }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          // The key a combobox opens its popup with.
          if (event.altKey && event.key === "ArrowDown" && !props.disabled && !props.readOnly) {
            event.preventDefault()
            setOpen(true)
          }
        }}
        trailing={({ labelledBy, label, disabled, readOnly, invalid }) => (
          <>
            <span aria-hidden="true" data-slot="date-range-separator" className="yk-date-picker-date-range-separator select-none">
              –
            </span>
            <DateInput
              nested
              value={end}
              defaultValue={defaultValue[1]}
              onValueChange={(next, details) => change([live.current[0], next], details)}
              onProblemChange={setEndProblem}
              name={endName}
              form={form}
              min={min}
              max={max}
              unavailable={unavailable}
              locale={locale}
              required={required}
              disabled={disabled}
              readOnly={readOnly}
              aria-label={label}
              aria-invalid={invalid || undefined}
              messages={{ ...dateWords, date: endWord ?? "End date" }}
            />
            <FieldButtons
              id={triggerId}
              name={openLabel}
              labelledBy={labelledBy}
              label={label}
              disabled={disabled}
              readOnly={readOnly}
              clearName={clearable ? (clearWord ?? "Clear") : undefined}
              filled={start !== null || end !== null}
              onClear={(event) => {
                const details = createChangeEventDetails(REASONS.clearPress, event.nativeEvent)
                let kept = false
                flushSync(() => {
                  kept = change([null, null], details)
                  if (kept) setCleared((count) => count + 1)
                })
                // The field is empty and ready for a new start.
                if (kept) field.current?.querySelector<HTMLInputElement>("input[data-type]")?.focus()
              }}
            />
          </>
        )}
      />
      <PopoverContent anchor={field} align="start" className="w-auto yk-date-picker-date-range-picker-popover-content" aria-label={openLabel} initialFocus={() => focusInside(popup.current)} ref={popup}>
        <div className="flex flex-col md:flex-row">
          {presets?.length ? (
            <Presets
              presets={presets}
              name={presetsWord ?? "Presets"}
              isCurrent={([first, last]) => anchor === null && first === start && last === end}
              isRefused={([first, last]) => {
                if (first === null || last === null || last < first) return true
                const refused = (date: string) => (min !== undefined && date < min.slice(0, 10)) || (max !== undefined && date > max.slice(0, 10)) || Boolean(unavailable?.(date))
                return refused(first) || refused(last) || spansUnavailable(first, last) || lengthProblem(first, last) !== ""
              }}
              onPick={(preset, event) => {
                setAnchor(null)
                setPreview(null)
                if (change(preset, createChangeEventDetails(REASONS.itemPress, event.nativeEvent)) && closeOnSelect) setOpen(false)
              }}
            />
          ) : null}
          <Calendar
            autoFocus
            defaultMonth={toDate(start) ?? openMonth(min, max)}
            numberOfMonths={2}
            {...calendar}
            mode="range"
            selected={{ from, to }}
            disabled={refusedDays(min, max, unavailable, cannotEnd ? [calendar?.disabled, cannotEnd].flat().filter((matcher) => matcher !== undefined) : calendar?.disabled)}
            onDayMouseEnter={(day) => anchor !== null && setPreview(toIso(day))}
            onDayFocus={(day) => anchor !== null && setPreview(toIso(day))}
            onSelect={(_range, day, _modifiers, event) => {
              const picked = toIso(day)
              const [first, last] = anchor === null ? [picked, picked] : [anchor, picked].sort()
              // The first pick starts a range. So does one whose range would hold a day nobody can pick.
              if (anchor === null || spansUnavailable(first, last)) {
                setAnchor(picked)
                setPreview(null)
                return
              }
              setAnchor(null)
              setPreview(null)
              if (change([first, last], createChangeEventDetails(REASONS.itemPress, event.nativeEvent)) && closeOnSelect) setOpen(false)
            }}
          />
        </div>
      </PopoverContent>
    </Popover>
  )
}

export { DatePicker, DateRangePicker }
