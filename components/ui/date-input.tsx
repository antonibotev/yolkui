"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import type { VariantProps } from "class-variance-authority"
import { createChangeEventDetails } from "@base-ui/react/internals/createBaseUIEventDetails"
import { useRegisterFieldControl } from "@base-ui/react/internals/field-register-control"
import { useFieldRootContext, type FieldRootContextType } from "@base-ui/react/internals/field-root-context"
import { useFormContext } from "@base-ui/react/internals/form-context"
import { useAriaLabelledBy, useLabelableContext, useLabelableId } from "@base-ui/react/internals/labelable-provider"
import { REASONS } from "@base-ui/react/internals/reasons"
import { inputGroupVariants } from "@/components/ui/input-group"
import { cn } from "@/lib/utils"

// The segment and date logic (from here to `normalizeValue`) adapts date-input-model.ts of
// Vercel UI SDK (github.com/vercel-labs/ui, Apache License 2.0,
// https://www.apache.org/licenses/LICENSE-2.0): dates only, no time-only input, and a
// locale's own letters as the placeholder.

type DateInputSegmentType = "year" | "month" | "day" | "hour" | "minute" | "second" | "dayPeriod" | "literal"
/** The smallest unit shown. `"day"` is a date alone; a time unit adds the time down to it. */
type DateInputGranularity = "day" | "hour" | "minute" | "second"
type HourCycle = 12 | 24
type EditableType = Exclude<DateInputSegmentType, "literal">
type Fields = Record<EditableType, number | null>
type Buffer = { type: EditableType; text: string } | null
type Format = { granularity: DateInputGranularity; hourCycle: HourCycle; locale: string }

type Segment = {
  key: string
  type: DateInputSegmentType
  /** What it shows: the number, padded, or AM and PM in the locale. Empty while it holds nothing. */
  text: string
  value: number | null
  min: number
  max: number
  /** Its name in the locale, like "month": what a screen reader calls it. */
  label: string
  /** The letters that stand in while it is empty, like "mm". */
  placeholder: string
}

const emptyFields = (): Fields => ({ year: null, month: null, day: null, hour: null, minute: null, second: null, dayPeriod: null })
const pad = (value: number, length: number) => String(value).padStart(length, "0")
const daysInMonth = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate()
const isoDate = (year: number, month: number, day: number) =>
  year >= 1 && year <= 9999 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month)
    ? `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`
    : null

function typesOf({ granularity, hourCycle }: Omit<Format, "locale">) {
  const types: EditableType[] = ["year", "month", "day"]
  if (granularity === "day") return types
  types.push("hour")
  if (granularity !== "hour") types.push("minute")
  if (granularity === "second") types.push("second")
  if (hourCycle === 12) types.push("dayPeriod")
  return types
}

/** A language tag `Intl` accepts, or English: a misspelt `lang` must not break the field. */
function safeLocale(locale: string | undefined) {
  try {
    return Intl.DateTimeFormat.supportedLocalesOf(locale ? [locale] : [])[0] ?? "en-US"
  } catch {
    return "en-US"
  }
}

// A locale's answers never change, and a field asks for them on every key, so the file computes each one once.
const cache = new Map<string, unknown>()
function once<T>(key: string, make: () => T) {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key) as T
}

function hourCycleOf(locale: string): HourCycle {
  return once(`cycle|${locale}`, () => {
    const { hourCycle } = new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions()
    return hourCycle === "h11" || hourCycle === "h12" ? 12 : 24
  })
}

const bidiMarks = /[‎‏؜]/g
/** The order and separators a locale writes a date in. Digits are always 0 to 9 and the calendar Gregorian. */
function layoutOf(format: Format) {
  return once(`layout|${JSON.stringify(format)}`, () => layoutFrom(format))
}

function layoutFrom(format: Format) {
  const types = typesOf(format)
  const has = (type: EditableType) => types.includes(type)
  const formatter = new Intl.DateTimeFormat(format.locale, {
    timeZone: "UTC",
    calendar: "gregory",
    numberingSystem: "latn",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    ...(has("hour") && { hour: "2-digit", hourCycle: format.hourCycle === 12 ? "h12" : "h23" }),
    ...(has("minute") && { minute: "2-digit" }),
    ...(has("second") && { second: "2-digit" }),
  })
  const layout: { type: DateInputSegmentType; text: string }[] = []
  for (const part of formatter.formatToParts(Date.UTC(2001, 1, 3, 16, 5, 6))) {
    if (part.type === "literal") {
      // Engines differ on the space before AM or PM, so the server's text matches the browser's.
      const text = part.value.replace(bidiMarks, "").replace(/\s/g, " ")
      const last = layout[layout.length - 1]
      if (last?.type === "literal") last.text += text
      else if (text) layout.push({ type: "literal", text })
    } else if (has(part.type as EditableType)) {
      layout.push({ type: part.type as EditableType, text: "" })
    }
  }
  while (layout[0]?.type === "literal") layout.shift()
  while (layout[layout.length - 1]?.type === "literal") layout.pop()
  return layout
}

function dayPeriodsOf(locale: string) {
  return once(`periods|${locale}`, (): [string, string] => {
    const formatter = new Intl.DateTimeFormat(locale, { hour: "numeric", hourCycle: "h12", timeZone: "UTC" })
    const name = (hour: number) => formatter.formatToParts(Date.UTC(2001, 0, 1, hour)).find((part) => part.type === "dayPeriod")?.value
    return [name(0) ?? "AM", name(12) ?? "PM"]
  })
}

const englishNames: Record<EditableType, string> = {
  year: "year",
  month: "month",
  day: "day",
  hour: "hour",
  minute: "minute",
  second: "second",
  dayPeriod: "AM/PM",
}
function labelOf(type: EditableType, locale: string) {
  return once(`label|${locale}|${type}`, () => {
    try {
      return new Intl.DisplayNames(locale, { type: "dateTimeField" }).of(type) ?? englishNames[type]
    } catch {
      return englishNames[type]
    }
  })
}

const digitsOf = (type: EditableType) => (type === "year" ? 4 : 2)

/**
 * What an empty segment shows: the first letter of its name in the locale, once per
 * digit ("mm", "TT", "aaaa"), as browsers write it. A script without letters to repeat
 * (Chinese, Japanese, Korean) shows the name itself.
 */
function placeholderOf(type: EditableType, locale: string) {
  if (type === "dayPeriod") return dayPeriodsOf(locale)[0]
  const name = labelOf(type, locale)
  const first = [...name][0] ?? ""
  return /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(first) ? name : first.repeat(digitsOf(type))
}

// The numbers a segment takes. A day takes what its month has, or 31 with no month
// yet, and February 29 with no year yet.
function boundsOf(type: EditableType, fields: Fields, hourCycle: HourCycle): [number, number] {
  switch (type) {
    case "year":
      return [1, 9999]
    case "month":
      return [1, 12]
    case "day":
      return [1, fields.month === null ? 31 : daysInMonth(fields.year ?? 2000, fields.month)]
    case "hour":
      return hourCycle === 12 ? [1, 12] : [0, 23]
    case "dayPeriod":
      return [0, 1]
    default:
      return [0, 59]
  }
}

// A day past its month's end becomes the month's last day.
function clampDay(fields: Fields) {
  if (fields.day === null || fields.month === null) return fields
  const last = daysInMonth(fields.year ?? 2000, fields.month)
  return fields.day > last ? { ...fields, day: last } : fields
}

function textOf(type: EditableType, value: number | null, locale: string) {
  if (value === null) return ""
  return type === "dayPeriod" ? dayPeriodsOf(locale)[value] : pad(value, digitsOf(type))
}

/** The segments in the locale's order. A segment in mid-typing shows its digits as typed, unpadded. */
function segmentsOf(format: Format, fields: Fields, buffer: Buffer): Segment[] {
  let literals = 0
  return layoutOf(format).map(({ type, text }) => {
    if (type === "literal") {
      return { key: `literal-${literals++}`, type, text, value: null, min: 0, max: 0, label: "", placeholder: "" }
    }
    const [min, max] = boundsOf(type, fields, format.hourCycle)
    const typing = buffer?.type === type ? buffer.text : null
    return {
      key: type,
      type,
      text: typing ?? textOf(type, fields[type], format.locale),
      value: fields[type],
      min,
      max,
      label: labelOf(type, format.locale),
      placeholder: placeholderOf(type, format.locale),
    }
  })
}

/**
 * A digit typed into a segment. It adds to the digits before it while the number still
 * fits, else starts over, and the segment is done once no other digit could follow,
 * like "4" for a month.
 */
function typeDigit(fields: Fields, buffer: Buffer, type: EditableType, digit: string, hourCycle: HourCycle) {
  const [min, max] = boundsOf(type, fields, hourCycle)
  const digits = digitsOf(type)
  let text = buffer?.type === type ? buffer.text + digit : digit
  if (text.length > digits || Number(text) > max) text = digit
  const number = Number(text)
  const done = text.length >= digits || number * 10 > max
  const next = { ...fields, [type]: number >= min && number <= max ? number : null }
  return {
    // 2, 20 and 202 are not leap years, so a year in mid-typing keeps February 29.
    fields: type === "year" && !done ? next : clampDay(next),
    buffer: done ? null : ({ type, text } as Buffer),
    done,
  }
}

/** A letter typed for AM or PM: the period whose name starts with it, in the locale or in English. */
function typePeriod(fields: Fields, letter: string, locale: string) {
  const lower = letter.toLowerCase()
  const names = dayPeriodsOf(locale)
  // Where both names start with it, like Malay's "PG" and "PTG", English decides.
  const shared = names.every((name) => name.toLowerCase().startsWith(lower))
  const index = names.findIndex((name, at) => [shared ? "" : name, at ? "pm" : "am"].some((candidate) => candidate && candidate.toLowerCase().startsWith(lower)))
  return index === -1 ? undefined : { ...fields, dayPeriod: index }
}

/** Steps a segment, wrapping at its ends without touching the others. An empty one starts at `start`. */
function stepField(fields: Fields, type: EditableType, delta: number, hourCycle: HourCycle, start: number) {
  const [min, max] = boundsOf(type, fields, hourCycle)
  const current = fields[type]
  const span = max - min + 1
  const value = current === null ? start : min + ((((current - min + delta) % span) + span) % span)
  return clampDay({ ...fields, [type]: value })
}

const pageSteps: Record<EditableType, number> = { year: 5, month: 3, day: 7, hour: 3, minute: 15, second: 15, dayPeriod: 1 }

/** The value the fields make, or `null` while any segment shown is empty. */
function valueOf(fields: Fields, format: Omit<Format, "locale">) {
  const types = typesOf(format)
  if (types.some((type) => fields[type] === null)) return null
  const date = isoDate(fields.year!, fields.month!, fields.day!)
  if (!date) return null
  if (!types.includes("hour")) return date
  const hour = format.hourCycle === 12 ? (fields.hour! % 12) + (fields.dayPeriod === 1 ? 12 : 0) : fields.hour!
  let time = `${pad(hour, 2)}:${pad(fields.minute ?? 0, 2)}`
  if (types.includes("second")) time += `:${pad(fields.second!, 2)}`
  return `${date}T${time}`
}

type Parts = { year: number; month: number; day: number; hour?: number; minute?: number; second?: number }
const datePattern = /^(\d{4})-(\d{2})-(\d{2})$/
const timePattern = /^(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?$/
function partsOf(value: unknown): Parts | undefined {
  if (typeof value !== "string") return undefined
  const [datePart, timePart = ""] = value.split("T")
  const date = datePattern.exec(datePart)
  if (!date) return undefined
  const [year, month, day] = [Number(date[1]), Number(date[2]), Number(date[3])]
  if (!isoDate(year, month, day)) return undefined
  if (!timePart) return { year, month, day }
  const time = timePattern.exec(timePart)
  if (!time) return undefined
  const [hour, minute, second] = [Number(time[1]), Number(time[2]), Number(time[3] ?? 0)]
  if (hour > 23 || minute > 59 || second > 59) return undefined
  return { year, month, day, hour, minute, second }
}

/** The fields an ISO value fills, for the segments shown. A date without a time starts its day. */
function fieldsOf(value: string | null, format: Omit<Format, "locale">) {
  const fields = emptyFields()
  const parts = partsOf(value)
  if (!parts) return fields
  const types = typesOf(format)
  Object.assign(fields, { year: parts.year, month: parts.month, day: parts.day })
  if (types.includes("hour")) {
    const hour = parts.hour ?? 0
    fields.hour = format.hourCycle === 12 ? hour % 12 || 12 : hour
    if (format.hourCycle === 12) fields.dayPeriod = hour >= 12 ? 1 : 0
    if (types.includes("minute")) fields.minute = parts.minute ?? 0
    if (types.includes("second")) fields.second = parts.second ?? 0
  }
  return fields
}

/** A value in the input's own shape, cut to its smallest unit, or `null` when it is not one it can show. */
const normalizeValue = (value: unknown, format: Omit<Format, "locale">) => valueOf(fieldsOf(typeof value === "string" ? value : null, format), format)

/** A date written the locale's way ("11/04/2026", "04.11.2026"), read in the order the locale shows it. */
function parseLocalDate(text: string, format: Format) {
  const numbers = text.match(/\d+/g)
  if (!numbers) return null
  const fields = emptyFields()
  const types = layoutOf(format)
    .map((item) => item.type)
    .filter((type): type is EditableType => type !== "literal" && type !== "dayPeriod")
  if (numbers.length < types.length) return null
  types.forEach((type, index) => {
    fields[type] = Number(numbers[index])
  })
  if (format.hourCycle === 12 && fields.hour !== null) {
    if (fields.hour < 1 || fields.hour > 12) return null
    const [, pm] = dayPeriodsOf(format.locale)
    fields.dayPeriod = new RegExp(`p\\.?m|${pm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i").test(text) ? 1 : 0
  }
  return valueOf(fields, format)
}

const rtlLanguages = new Set(["ar", "ckb", "dv", "fa", "he", "ps", "sd", "ug", "ur", "yi"])
/** The direction a locale writes in: its date keeps that order on a page of either direction. */
const directionOf = (locale: string) => (rtlLanguages.has(locale.split("-")[0].toLowerCase()) ? "rtl" : "ltr")

function setRef<T>(ref: React.RefObject<T | null>, node: T | null) {
  ref.current = node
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

type DateInputChangeDetails = ReturnType<typeof createChangeEventDetails>

export interface DateInputProps
  extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children">,
    VariantProps<typeof inputGroupVariants> {
  /** The date, as a native date input writes it: "2026-11-02", with a time "2026-11-02T14:30". `null` is empty. */
  value?: string | null
  /** The date it starts with, and goes back to when its form resets. */
  defaultValue?: string | null
  /** Runs with each whole date, and with `null` once someone erases a part of it. `eventDetails.cancel()` keeps the date. */
  onValueChange?: (value: string | null, eventDetails: DateInputChangeDetails) => void
  /** The smallest unit shown: `"day"` for a date, or `"hour"`, `"minute"`, `"second"` to add the time. */
  granularity?: DateInputGranularity
  /** A 12 or 24 hour clock for the time. The locale decides when left out. */
  hourCycle?: HourCycle
  /** The earliest date. An earlier one is invalid. */
  min?: string
  /** The latest date. A date alone takes any time that day. */
  max?: string
  /** Returns true for a date that cannot be chosen, given as "2026-11-02". */
  unavailable?: (date: string) => boolean
  /** The language whose order and separators it shows. The page's `lang` when left out. */
  locale?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  /** The name its date submits under. */
  name?: string
  /** The id of the form it belongs to, when it is not inside it. */
  form?: string
  /**
   * What sits at the field's end, after the date: an InputGroupAddon with a button, as a
   * calendar button. A function gets the field's name and state, to name the button after it.
   */
  trailing?: React.ReactNode | ((state: DateInputTrailingState) => React.ReactNode)
  /** A problem your code found, in words. The field is invalid while it holds one, with this as its error. */
  error?: string
  /** Runs with what is wrong with the date, in the browser's words or the field's own, and with "" once nothing is. */
  onProblemChange?: (problem: string) => void
  /**
   * A second date inside another DateInput's `trailing`, as the end of a range: it draws
   * no box of its own and leaves the label, the description and the Field to the outer one.
   */
  nested?: boolean
  /** The words it uses, to translate. */
  messages?: {
    /** The error for a date typed halfway. */
    incomplete?: string
    /** The error for a date `unavailable` refuses. */
    unavailable?: string
    /** What a screen reader says for a part with nothing in it. */
    empty?: string
    /** Said with each part, after its unit, where one field holds two dates: "Start date". */
    date?: string
  }
}

type DateInputTrailingState = {
  /** The ids that name the field, when a label does. */
  labelledBy: string | undefined
  /** The field's `aria-label`, when it has one. */
  label: string | undefined
  disabled: boolean
  readOnly: boolean
  invalid: boolean
}

// What a nested date reads in place of the Field: the outer date owns the Field.
const nothing = () => {}
const detached = {
  disabled: false,
  name: undefined,
  state: { valid: null },
  validityData: { initialValue: null },
  validationMode: "onSubmit",
  setFilled: nothing,
  setDirty: nothing,
  setTouched: nothing,
  setFocused: nothing,
  validation: { inputRef: { current: null }, change: nothing, commit: async () => {} },
} as unknown as FieldRootContextType

type Editing = { fields: Fields; buffer: Buffer; fieldsFor: string }
const notEditing: Editing = { fields: emptyFields(), buffer: null, fieldsFor: "" }
const separators = /[\s/.,:\-]/

function DateInput({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  granularity = "day",
  hourCycle: hourCycleProp,
  min,
  max,
  unavailable,
  locale: localeProp,
  disabled: disabledProp = false,
  readOnly = false,
  required = false,
  name: nameProp,
  form,
  id: idProp,
  messages,
  trailing,
  error,
  onProblemChange,
  nested = false,
  size,
  shape,
  className,
  "aria-label": ariaLabelProp,
  "aria-labelledby": ariaLabelledByProp,
  "aria-describedby": ariaDescribedByProp,
  "aria-invalid": ariaInvalidProp,
  ref,
  onBlur,
  onFocus,
  onMouseDown,
  ...props
}: DateInputProps) {
  const fieldContext = useFieldRootContext()
  const field = nested ? detached : fieldContext
  const { clearErrors } = useFormContext()
  const { getDescriptionProps, labelId } = useLabelableContext()
  const { validation } = field
  const disabled = field.disabled || disabledProp
  const name = field.name ?? nameProp
  const words = { incomplete: "Enter a valid date.", unavailable: "This date isn't available.", empty: "Empty", ...messages }

  // The server cannot know the page's language, so the first paint is English, as the
  // server drew it, and the page's own language follows once it has hydrated.
  const hydrated = useHydrated()
  const locale = safeLocale(localeProp ?? (hydrated ? document.documentElement.lang || undefined : undefined))
  const hourCycle = hourCycleProp ?? hourCycleOf(locale)
  const format = React.useMemo(() => ({ granularity, hourCycle, locale }), [granularity, hourCycle, locale])

  const controlled = valueProp !== undefined
  const [inner, setInner] = React.useState(defaultValue)
  const value = normalizeValue(controlled ? valueProp : inner, format)

  // The digits someone types over the value. They count only while the value they
  // cover still shows, so a value set from outside replaces them.
  const [editing, setEditingState] = React.useState(notEditing)
  const live = React.useRef({ editing, value })
  React.useLayoutEffect(() => {
    live.current = { editing, value }
  })
  const setEditing = (next: Editing) => {
    live.current = { ...live.current, editing: next }
    setEditingState(next)
  }

  const isEditing = editing.fieldsFor === String(value)
  const fields = isEditing ? editing.fields : fieldsOf(value, format)
  const segments = segmentsOf(format, fields, isEditing ? editing.buffer : null)
  const types = typesOf(format)
  const incomplete = value === null && (types.some((type) => fields[type] !== null) || (isEditing && editing.buffer !== null))

  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const hiddenRef = React.useRef<HTMLInputElement | null>(null)
  const fieldInput = validation.inputRef
  // The Field reads validity from the hidden input, so it gets the same element.
  const setHidden = React.useCallback(
    (node: HTMLInputElement | null) => {
      hiddenRef.current = node
      if (!nested) setRef(fieldInput, node)
    },
    [fieldInput, nested],
  )
  const inputs = React.useRef(new Map<EditableType, HTMLInputElement>())
  const firstInput = React.useMemo(
    () => ({
      get current() {
        return rootRef.current?.querySelector<HTMLInputElement>("input[data-type]") ?? null
      },
    }),
    [],
  )

  const id = useLabelableId({ id: idProp, enabled: !nested })
  const ariaLabelledBy = useAriaLabelledBy(ariaLabelledByProp, labelId, firstInput, true, id)
  const describedBy = [ariaDescribedByProp, nested ? undefined : (getDescriptionProps({})["aria-describedby"] as string | undefined)].filter(Boolean).join(" ") || undefined
  useRegisterFieldControl(firstInput, id, value ?? "", undefined, !disabled && !nested, nameProp)

  const invalid = !disabled && (field.state.valid === false || ariaInvalidProp === true || ariaInvalidProp === "true")

  // The hidden input carries the date into the form and into the browser's own checks
  // (required, min, max). A date typed halfway, or one that is unavailable, is a check
  // of ours, written into the same input.
  const problem = readOnly ? "" : incomplete ? words.incomplete : value !== null && unavailable?.(value.slice(0, 10)) ? words.unavailable : (error ?? "")
  React.useLayoutEffect(() => {
    hiddenRef.current?.setCustomValidity(problem)
  }, [problem])
  const reportProblem = React.useEffectEvent(() => {
    const hidden = hiddenRef.current
    onProblemChange?.(hidden && !disabled && !hidden.validity.valid ? hidden.validationMessage || words.incomplete : "")
  })
  React.useLayoutEffect(() => {
    reportProblem()
  }, [problem, value, min, max, required, readOnly, disabled])

  // A form that stops on this date points at the hidden input, and focus goes on to a part.
  const focusPart = () => {
    const parts = [...(rootRef.current?.querySelectorAll<HTMLInputElement>("input[data-type]") ?? [])]
    // A problem from outside is the nested date's when there is one: focus goes there.
    const theirs = parts.filter((part) => !isOwn(part))
    const pool = error && problem === error && theirs.length ? theirs : parts.filter(isOwn)
    ;(pool.find((part) => part.dataset.empty !== undefined) ?? pool[0])?.focus()
  }
  // Firefox keeps its message up, over what is below the field, until the input it points
  // at blurs or turns valid. That input lost focus before Firefox began to listen, so it
  // hears of neither: tell it once the date is right, or focus leaves the field.
  const pointedAt = React.useRef(false)
  const letGo = React.useEffectEvent((always: boolean) => {
    const hidden = hiddenRef.current
    if (!pointedAt.current || !hidden || !(always || hidden.validity.valid)) return
    pointedAt.current = false
    hidden.dispatchEvent(new Event("blur"))
  })
  React.useEffect(() => {
    letGo(false)
  }, [problem, value, min, max, required, readOnly, disabled])

  const filled = value !== null
  const { setFilled, setDirty, setTouched, setFocused, validityData, validationMode } = field
  React.useLayoutEffect(() => {
    setFilled(filled)
  }, [filled, setFilled])

  // The Field checks again once the date, or what is wrong with it, changes.
  const checked = React.useRef(`${value}|${problem}`)
  const recheck = React.useEffectEvent(() => {
    clearErrors(name)
    setDirty(value !== (validityData.initialValue ?? null))
    validation.change(value ?? "")
  })
  React.useLayoutEffect(() => {
    const key = `${value}|${problem}`
    if (checked.current !== key) {
      checked.current = key
      recheck()
    }
  }, [value, problem])

  function commit(next: string | null, reason: DateInputChangeDetails["reason"], event?: Event) {
    if (next === live.current.value) return true
    const details = createChangeEventDetails(reason, event)
    onValueChange?.(next, details)
    if (details.isCanceled) return false
    if (!controlled) setInner(next)
    live.current = { ...live.current, value: next }
    return true
  }

  /** Writes the digits typed. It reports the date once every part holds something, and `null` when one empties. */
  function edit(next: Fields, buffer: Buffer, reason: DateInputChangeDetails["reason"], event?: Event) {
    if (buffer) return setEditing({ fields: next, buffer, fieldsFor: String(live.current.value) })
    const nextValue = valueOf(next, format)
    commit(nextValue, reason, event)
    setEditing({ fields: next, buffer: null, fieldsFor: String(nextValue) })
  }

  const shown = () => {
    const { editing: typed, value: current } = live.current
    const typing = typed.fieldsFor === String(current)
    return { fields: typing ? typed.fields : fieldsOf(current, format), buffer: typing ? typed.buffer : null }
  }

  /** Keeps the digits typed so far, when focus leaves or the form submits. */
  function finish(event?: Event) {
    const { fields: typed, buffer } = shown()
    if (buffer) edit(clampDay(typed), null, REASONS.inputChange, event)
  }

  function setValue(next: string | null, reason: DateInputChangeDetails["reason"], event?: Event) {
    if (commit(next, reason, event)) setEditing(notEditing)
  }

  const order = () => segments.filter((segment) => segment.type !== "literal").map((segment) => segment.type as EditableType)
  function move(from: EditableType, offset: number) {
    const list = order()
    const target = inputs.current.get(list[list.indexOf(from) + offset])
    // The next part sits beside this one, and iOS would scroll the page on every move.
    target?.focus({ preventScroll: true })
    return target ? list[list.indexOf(from) + offset] : null
  }

  const editable = !disabled && !readOnly
  // The part typing just moved into by itself: a separator typed next belongs to the part before it.
  const advancedInto = React.useRef<EditableType | null>(null)

  // Characters typed into a part. Digits fill it, a letter picks AM or PM, and a
  // separator moves on. Once a part is done the rest go to the next one.
  function insert(type: EditableType, text: string, event: Event) {
    let current = type
    for (const char of text) {
      const { fields: typed, buffer } = shown()
      const justAdvanced = advancedInto.current === current
      advancedInto.current = null
      if (/\d/.test(char) && current !== "dayPeriod") {
        const result = typeDigit(typed, buffer, current, char, hourCycle)
        edit(result.fields, result.buffer, REASONS.inputChange, event)
        if (!result.done) continue
        const next = move(current, 1)
        if (!next) break
        current = next
        advancedInto.current = next
      } else if (separators.test(char)) {
        // A separator right after a part filled itself, or in a part with nothing typed, moves nowhere.
        if (justAdvanced || (buffer?.type !== current && typed[current] === null)) continue
        finish(event)
        const next = move(current, 1)
        if (!next) break
        current = next
      } else if (/\p{L}/u.test(char)) {
        const period = typePeriod(typed, char, locale)
        if (period && hourCycle === 12) {
          edit(period, null, REASONS.inputChange, event)
          if (current === "dayPeriod" && !move(current, 1)) break
        }
      }
    }
  }

  // Backspace removes the last digit typed, then empties the part, then moves back. Delete empties it.
  function remove(type: EditableType, backward: boolean, event: Event) {
    const { fields: typed, buffer } = shown()
    if (backward && buffer?.type === type && buffer.text.length > 1) {
      const text = buffer.text.slice(0, -1)
      const result = typeDigit({ ...typed, [type]: null }, null, type, text, hourCycle)
      return edit(result.fields, { type, text }, REASONS.inputChange, event)
    }
    if (typed[type] !== null || buffer?.type === type) return edit({ ...typed, [type]: null }, null, REASONS.inputChange, event)
    if (backward) move(type, -1)
  }

  function step(type: EditableType, key: string, event: Event) {
    const { fields: typed } = shown()
    const [low, high] = boundsOf(type, typed, hourCycle)
    if (key === "Home" || key === "End") {
      return edit(clampDay({ ...typed, [type]: key === "Home" ? low : high }), null, REASONS.keyboard, event)
    }
    const direction = key === "ArrowUp" || key === "PageUp" ? 1 : -1
    // An empty part starts at today, or at the start of the day.
    const now = new Date()
    const start =
      type === "year" ? now.getFullYear() : type === "month" ? now.getMonth() + 1 : type === "day" ? Math.min(now.getDate(), high) : direction === 1 ? low : high
    edit(stepField(typed, type, direction * (key.startsWith("Page") ? pageSteps[type] : 1), hourCycle, start), null, REASONS.keyboard, event)
  }

  const owningForm = () => (form ? (document.getElementById(form) as HTMLFormElement | null) : (hiddenRef.current?.form ?? null))

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>, type: EditableType) {
    // An input method is composing: its keys are not ours.
    if (event.nativeEvent.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey) return
    const { key } = event
    if (key === "ArrowLeft" || key === "ArrowRight") {
      event.preventDefault()
      move(type, (key === "ArrowRight") !== (directionOf(locale) === "rtl") ? 1 : -1)
    } else if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(key)) {
      event.preventDefault()
      if (editable) step(type, key, event.nativeEvent)
    } else if (key === "Backspace" || key === "Delete") {
      // WebKit sends no beforeinput when a part has nothing left to delete, so this handler takes the key in every browser.
      event.preventDefault()
      if (editable) remove(type, key === "Backspace", event.nativeEvent)
    } else if (key === "Enter") {
      // Several text inputs in a form submit on Enter only when it has a submit button: ask the form ourselves.
      event.preventDefault()
      // The form reads the hidden input, so the digits typed so far go into it first.
      flushSync(() => finish(event.nativeEvent))
      owningForm()?.requestSubmit()
    }
  }

  const isOwn = (part: Element) => part.closest("[data-slot=date-input]") === rootRef.current

  // Every edit goes through here, so the browser never writes a part's text itself.
  const handleBeforeInput = React.useEffectEvent((event: InputEvent) => {
    const target = event.target as HTMLInputElement
    const type = target.dataset?.type as EditableType | undefined
    // A date nested in this one takes its own typing.
    if (!type || !isOwn(target) || (event.isComposing && !event.cancelable)) return
    event.preventDefault()
    if (!editable) return
    const kind = event.inputType
    if (kind.startsWith("insert") && kind !== "insertFromPaste" && kind !== "insertFromDrop" && event.data) insert(type, event.data, event)
    else if (kind.startsWith("delete")) remove(type, kind.includes("Backward"), event)
  })
  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const listener = (event: Event) => handleBeforeInput(event as InputEvent)
    root.addEventListener("beforeinput", listener)
    return () => root.removeEventListener("beforeinput", listener)
  }, [])

  // Text the browser wrote anyway, like an input method's: the digits in it fill the part.
  function adopt(type: EditableType, typed: string, event: Event) {
    const was = segments.find((segment) => segment.type === type)?.text ?? ""
    if (typed === was || !editable) return
    // East Asian input methods commit full-width digits and letters.
    const text = typed.normalize("NFKC")
    const digits = text.replace(/\D/g, "")
    if (type === "dayPeriod" || digits === "") {
      const letter = text.replace(/[^\p{L}]/gu, "").slice(-1)
      if (letter) return insert(type, letter, event)
      return edit({ ...shown().fields, [type]: null }, null, REASONS.inputChange, event)
    }
    const added = was && text.startsWith(was) ? digits.slice(was.replace(/\D/g, "").length) : digits
    insert(type, added || digits.slice(-1), event)
  }

  function handlePaste(event: React.ClipboardEvent<HTMLInputElement>) {
    const text = event.clipboardData.getData("text/plain").trim()
    event.preventDefault()
    if (!text || !editable) return
    const next = normalizeValue(text, format) ?? parseLocalDate(text, format)
    if (next !== null) setValue(next, REASONS.inputPaste, event.nativeEvent)
  }

  // A form reset brings back the date it started with.
  const handleReset = React.useEffectEvent((event: Event) => {
    setValue(normalizeValue(defaultValue, format), REASONS.none, event)
    setEditing(notEditing)
  })
  React.useEffect(() => {
    const owner = form ? document.getElementById(form) : hiddenRef.current?.form
    if (!owner) return
    const listener = (event: Event) => handleReset(event)
    owner.addEventListener("reset", listener)
    return () => owner.removeEventListener("reset", listener)
  }, [form])

  // Nothing names the group: a reader would hear "month" with no idea of which date.
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const frame = requestAnimationFrame(() => {
      const root = rootRef.current
      if (root && !nested && !root.getAttribute("aria-label")?.trim() && !root.getAttribute("aria-labelledby")?.trim()) {
        console.warn("YolkUI DateInput: it has no name. Put it in a Field with a FieldLabel, or give it an aria-label.", root)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [nested])

  const mergedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node
    },
    [ref],
  )

  const last = order().at(-1)
  const first = order()[0]
  const partId = React.useId()

  const parts = segments.map((segment) =>
          segment.type === "literal" ? (
            <span key={segment.key} aria-hidden="true" data-slot="date-input-segment" data-type="literal" className="whitespace-pre text-muted-foreground">
              {segment.text}
            </span>
          ) : (
            <span key={segment.key} className="relative inline-grid">
              {/* A part is as wide as its widest text, whatever it holds, so nothing in the field
                  moves while someone types a date. */}
              {widestOf(segment, segments, locale).map((text) => (
                <span key={text} aria-hidden="true" className="invisible col-start-1 row-start-1 px-0.5 whitespace-pre">
                  {text}
                </span>
              ))}
              <input
                ref={(node) => {
                  if (node) inputs.current.set(segment.type as EditableType, node)
                  else inputs.current.delete(segment.type as EditableType)
                }}
                id={segment.type === first && id ? id : `${partId}-${segment.type}`}
                type="text"
                role="spinbutton"
                data-slot="date-input-segment"
                data-type={segment.type}
                {...(segment.text === "" && { "data-empty": "" })}
                // A part says its unit, then the field's name: "month, Start date". Tab lands on a part,
                // and a reader that skips the group would otherwise say "month" with no date to go with it.
                aria-label={[segment.label, words.date, ariaLabelledBy ? undefined : ariaLabelProp].filter(Boolean).join(", ")}
                aria-labelledby={ariaLabelledBy ? `${segment.type === first && id ? id : `${partId}-${segment.type}`} ${ariaLabelledBy}` : undefined}
                aria-describedby={segment.type === first ? describedBy : undefined}
                aria-valuenow={segment.value ?? undefined}
                // AM and PM are two names, not a range of numbers.
                aria-valuemin={segment.type === "dayPeriod" ? undefined : segment.min}
                aria-valuemax={segment.type === "dayPeriod" ? undefined : segment.max}
                aria-valuetext={valueTextOf(segment, locale) || words.empty}
                aria-invalid={invalid || undefined}
                inputMode={segment.type === "dayPeriod" ? "text" : "numeric"}
                enterKeyHint={segment.type === last ? "done" : "next"}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                disabled={disabled}
                readOnly={readOnly}
                value={segment.text}
                placeholder={segment.placeholder}
                onChange={(event) => adopt(segment.type as EditableType, event.currentTarget.value, event.nativeEvent)}
                onKeyDown={(event) => handleKeyDown(event, segment.type as EditableType)}
                onPaste={handlePaste}
                onBlur={(event) => finish(event.nativeEvent)}
                className={cn(
                  "absolute inset-0 size-full min-w-0 rounded-xs bg-transparent px-0.5 text-center caret-transparent outline-none",
                  "placeholder:text-muted-foreground",
                  // Tab selects an input's text, and the browser's own selection colour would sit on top of the tint.
                  "selection:bg-transparent selection:text-inherit",
                  // The focused part wears the tint of selected text. Not while read-only: it takes no typing.
                  "not-read-only:focus:bg-info-subtle dark:not-read-only:focus:bg-info/15",
                  // Important: the tint above names more states than this rule, and would win.
                  "forced-colors:focus:bg-[Highlight]! forced-colors:focus:text-[HighlightText]! forced-colors:focus:placeholder:text-[HighlightText]! forced-colors:focus:forced-color-adjust-none",
                  "disabled:cursor-not-allowed",
                )}
              />
            </span>
          ),
        )

  return (
    <div
      {...props}
      ref={mergedRef}
      {...(!nested && { role: "group", "aria-label": ariaLabelProp, "aria-labelledby": ariaLabelledBy, "aria-describedby": describedBy })}
      data-slot="date-input"
      data-size={size ?? "default"}
      data-shape={shape ?? "default"}
      {...(disabled && { "data-disabled": "" })}
      {...(readOnly && { "data-readonly": "" })}
      {...(required && { "data-required": "" })}
      {...(invalid && { "data-invalid": "" })}
      {...(!filled && !incomplete && { "data-empty": "" })}
      // A nested date is its own row of parts, one level under the outer field.
      {...(nested && { dir: directionOf(locale) })}
      className={nested ? cn("relative -mx-0.5 flex min-w-0 items-center", className) : cn(inputGroupVariants({ size, shape }), "w-fit max-w-full gap-0 tabular-nums", className)}
      onMouseDown={(event) => {
        onMouseDown?.(event)
        // A press on the box, or between the parts, goes to the nearest part, so the whole field takes a tap.
        // A button at the field's end keeps its own press.
        if (event.defaultPrevented || (event.target as HTMLElement).closest("input[data-type], button, a")) return
        event.preventDefault()
        if (disabled) return
        const distance = (input: HTMLInputElement) => {
          const { left, right } = input.getBoundingClientRect()
          return Math.max(left - event.clientX, event.clientX - right, 0)
        }
        const nearest = [...inputs.current.values()].reduce<HTMLInputElement | null>((best, input) => (!best || distance(input) < distance(best) ? input : best), null)
        nearest?.focus()
      }}
      onFocus={(event) => {
        onFocus?.(event)
        setFocused(true)
      }}
      onBlur={(event) => {
        onBlur?.(event)
        if (event.currentTarget.contains(event.relatedTarget)) return
        finish(event.nativeEvent)
        letGo(true)
        setTouched(true)
        setFocused(false)
        if (validationMode === "onBlur") void validation.commit(live.current.value ?? "")
      }}
    >
      {/* The date keeps its locale's order on a page of either direction. The row sits 2px
          out on each side, so the digits start on the field's padding, as Input's text does. */}
      {nested ? parts : (
        <span dir={directionOf(locale)} className="-mx-0.5 flex min-w-0 items-center">
          {parts}
        </span>
      )}
      {/* Before what trails it, so a form reads this date ahead of one nested there. */}
      <input
        ref={setHidden}
        // The browser focuses it to show what is wrong: the first empty part takes that focus, or the first one.
        onFocus={focusPart}
        onInvalid={() => {
          pointedAt.current = true
          // WebKit focuses it without a focus event: look once the browser is done.
          setTimeout(() => {
            if (document.activeElement === hiddenRef.current) focusPart()
          })
        }}
        aria-invalid={invalid || undefined}
        type={granularity === "day" ? "date" : "datetime-local"}
        step={granularity === "second" ? 1 : undefined}
        name={name}
        form={form}
        value={value ?? ""}
        min={min && boundOf(min, granularity, "min")}
        max={max && boundOf(max, granularity, "max")}
        // A date nobody can change is not theirs to fix: a read-only field never stops its form.
        required={required && !readOnly}
        disabled={disabled}
        aria-hidden="true"
        tabIndex={-1}
        // The browser restored or filled it: the parts follow.
        onChange={(event) => setValue(normalizeValue(event.currentTarget.value, format), REASONS.none, event.nativeEvent)}
        className="pointer-events-none absolute start-0 bottom-0 size-px opacity-0"
      />
      {typeof trailing === "function" ? trailing({ labelledBy: ariaLabelledBy, label: ariaLabelProp, disabled, readOnly, invalid }) : trailing}
    </div>
  )
}

/** What a reader hears for a part: its text, and for a month its name too ("11, November"). */
function valueTextOf(segment: Segment, locale: string) {
  if (segment.type !== "month" || segment.value === null) return segment.text
  const month = segment.value
  const name = once(`month|${locale}|${month}`, () => new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" }).format(Date.UTC(2001, month - 1, 1)))
  return `${segment.text}, ${name}`
}

/**
 * Every text a part can show at its widest. The two-digit parts share one list (each
 * one's letters, and two zeros), so the month, the day and the minutes come out equally
 * wide whatever their letters are. The year takes the same spare room as they do (two
 * zeros beside each of their texts), so the gaps beside every separator match once the
 * date holds digits.
 */
function widestOf(segment: Segment, segments: Segment[], locale: string) {
  const type = segment.type as EditableType
  if (type === "dayPeriod") return [...new Set(dayPeriodsOf(locale))]
  const twoDigit = [...new Set([...segments.filter((other) => other.type !== "literal" && other.type !== "year" && other.type !== "dayPeriod").map((other) => other.placeholder), "00"])]
  return type === "year" ? [...new Set([segment.placeholder, ...twoDigit.map((text) => `00${text}`)])] : twoDigit
}

/** A bound as the hidden input needs it: a date for a date, and a whole day's edge for a date with a time. */
function boundOf(bound: string, granularity: DateInputGranularity, edge: "min" | "max") {
  if (granularity === "day") return bound.slice(0, 10)
  return bound.includes("T") ? bound : `${bound}T${edge === "min" ? "00:00" : "23:59:59"}`
}

export { DateInput }
export type { DateInputChangeDetails, DateInputTrailingState }
