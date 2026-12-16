"use client"

import * as React from "react"
import { Slider as SliderPrimitive } from "@base-ui/react/slider"

import { cn } from "@/lib/utils"

/**
 * Lets a part's className be a function of Base UI's state, as Base UI allows.
 * Copied into each component file so it installs alone, even into a project whose
 * utils predate it.
 */
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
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

function formatNumber(value: number, locale: Intl.LocalesArgument, format: Intl.NumberFormatOptions | undefined) {
  return new Intl.NumberFormat(locale, format).format(value)
}

/**
 * In development, warns once when a thumb has no name: a reader hears "slider, 40"
 * with nothing to say what it sets. Checked one frame after mount, so Base UI has
 * linked a SliderLabel or a FieldLabel through aria-labelledby.
 */
function useNameWarning(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const frame = requestAnimationFrame(() => {
      const root = ref.current
      if (!root) return
      for (const input of root.querySelectorAll<HTMLInputElement>('input[type="range"]')) {
        const labelledBy = (input.getAttribute("aria-labelledby") ?? "")
          .split(/\s+/)
          .map((id) => (id ? (document.getElementById(id)?.textContent?.trim() ?? "") : ""))
          .join("")
        if (!input.getAttribute("aria-label")?.trim() && !labelledBy) {
          console.warn(
            "YolkUI Slider: a thumb has no name. Put a SliderLabel inside the Slider, use it in a Field with a FieldLabel, or pass aria-label (getAriaLabel for each thumb of a range).",
            input,
          )
          return
        }
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [ref])
}

/** A step drawn under the track: a number gets its own formatted label, an object sets its own (`label: null` for a tick alone). */
type SliderMark = number | { value: number; label?: React.ReactNode }

/**
 * In a range, a thumb stops at the one beside it, so a reader should hear that as its
 * least or greatest value (WAI-ARIA's multi-thumb slider). Base UI writes the whole
 * slider's min and max on every thumb's range input, so they are narrowed here each
 * time a thumb's value changes. The input's own min and max, not aria-valuemin and
 * aria-valuemax, which ARIA in HTML asks authors not to put on a range input; a
 * reader's own increase and decrease then stop at the neighbour too.
 */
function useRangeBounds(ref: React.RefObject<HTMLElement | null>, min: number, max: number, gap: number) {
  React.useEffect(() => {
    const root = ref.current
    if (!root) return
    const update = () => {
      const inputs = Array.from(root.querySelectorAll<HTMLInputElement>("input[type=range]"))
      if (inputs.length < 2) return
      inputs.forEach((input, index) => {
        const before = inputs[index - 1]
        const after = inputs[index + 1]
        input.min = String(before ? before.valueAsNumber + gap : min)
        input.max = String(after ? after.valueAsNumber - gap : max)
      })
    }
    update()
    const observer = new MutationObserver(update)
    observer.observe(root, { subtree: true, attributes: true, attributeFilter: ["aria-valuenow"] })
    return () => observer.disconnect()
  }, [ref, min, max, gap])
}

/**
 * Half the thumb (20px): with thumbAlignment="edge" the thumb's centre runs from 10px
 * to the width less 10px, so a mark at a value sits under the thumb's centre there.
 */
const THUMB_HALF = "0.625rem"

interface SliderProps extends Omit<SliderPrimitive.Root.Props, "className"> {
  className?: SliderPrimitive.Root.Props["className"]
  /**
   * Ticks with numbers under the track, for a few named stops (0 · 25 · 50 · 75 · 100).
   * Each is a value, or `{ value, label }`; `label: null` draws the tick alone.
   */
  marks?: SliderMark[]
  /** The thumb's name, when there is no SliderLabel or FieldLabel. */
  "aria-label"?: string
  /** Each thumb's name in a range, e.g. `(i) => (i === 0 ? "Minimum price" : "Maximum price")`. */
  getAriaLabel?: (index: number) => string
  /** What a screen reader hears for a thumb's value, e.g. `(formatted) => `${formatted} percent``. */
  getAriaValueText?: (formattedValue: string, value: number, index: number) => string
}

/**
 * A value picked by dragging along a line, on Base UI's Slider: one thumb picks a
 * number, two pick a range (`defaultValue={[20, 70]}`). shadcn's single part and
 * data-slots, drawn our way: a 4px track, the primary fill and a 20px knob made of
 * the Switch's thumb. SliderLabel and SliderValue go inside, on one line above the
 * track as on Progress; the track follows them.
 */
function Slider({
  className,
  children,
  value,
  defaultValue,
  min = 0,
  max = 100,
  marks,
  orientation = "horizontal",
  format,
  locale,
  disabled,
  "aria-label": ariaLabel,
  getAriaLabel,
  getAriaValueText,
  ref,
  ...props
}: SliderProps & { ref?: React.Ref<HTMLDivElement> }) {
  const localRef = React.useRef<HTMLDivElement>(null)
  // Our ref reads the element for the warning; the page's ref still gets it.
  const mergedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      localRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )
  useNameWarning(localRef)
  useRangeBounds(localRef, min, max, (props.minStepsBetweenValues ?? 0) * (props.step ?? 1))

  // Numbers (SliderValue, the marks, what a reader hears) are written
  // the US way until the page has hydrated, then in the browser's language, so the
  // server's HTML and the first client render agree; a translated site passes
  // locale and keeps it throughout.
  const hydrated = useHydrated()
  const numberLocale = locale ?? (hydrated ? undefined : "en-US")

  // One thumb per value. Base UI starts a slider with no value at min, one thumb.
  const initial = value ?? defaultValue
  const thumbCount = Array.isArray(initial) ? initial.length : 1

  return (
    <SliderPrimitive.Root
      ref={mergedRef}
      data-slot="slider"
      value={value}
      defaultValue={defaultValue}
      min={min}
      max={max}
      orientation={orientation}
      format={format}
      locale={numberLocale}
      disabled={disabled}
      // The thumb stays inside the track at both ends, as shadcn's: a slider at 0 or
      // 100 never reaches past the box it is laid out in.
      thumbAlignment="edge"
      className={mergeClassName(
        cn(
          // A label and a SliderValue share the first line, the track takes the whole
          // second one, 8 below: Progress's row, so the two read as a pair.
          "group/slider flex w-full flex-wrap items-center gap-x-3 gap-y-2",
          "data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col data-[orientation=vertical]:flex-nowrap",
          // Disabled fades once, here. Base UI disables the range inputs natively (as
          // Input's own field), so a disabled slider leaves the Tab order: say why in
          // a FieldDescription, a Tooltip has nothing to hang on.
          "data-disabled:cursor-not-allowed data-disabled:opacity-60 forced-colors:data-disabled:opacity-100",
        ),
        className,
      )}
      {...props}
    >
      {children}
      <SliderPrimitive.Control
        data-slot="slider-control"
        className={cn(
          // 20px tall, the knob's height; its 28px hit area reaches 4px past the row.
          // touch-none keeps a drag from scrolling the page.
          "relative flex h-5 w-full basis-full touch-none items-center select-none not-data-disabled:cursor-pointer",
          "data-[orientation=vertical]:h-auto data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:w-5 data-[orientation=vertical]:basis-auto data-[orientation=vertical]:flex-1 data-[orientation=vertical]:flex-col",
        )}
      >
        <SliderPrimitive.Track
          data-slot="slider-track"
          className={cn(
            "relative grow overflow-hidden rounded-full bg-muted select-none",
            "data-[orientation=horizontal]:h-1 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1",
            "forced-colors:outline-1 forced-colors:outline-solid forced-colors:outline-[CanvasText]",
          )}
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            className={cn(
              "bg-primary select-none data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full",
              "forced-colors:bg-[CanvasText] forced-colors:forced-color-adjust-none",
              "forced-colors:group-data-disabled/slider:bg-[GrayText]",
            )}
          />
        </SliderPrimitive.Track>
        {Array.from({ length: thumbCount }, (_, index) => (
          <SliderThumb
            key={index}
            index={index}
            // Spread only when set, so an undefined never overrides Base UI's own.
            {...(ariaLabel && !getAriaLabel ? { "aria-label": ariaLabel } : {})}
            {...(getAriaLabel ? { getAriaLabel } : {})}
            {...(getAriaValueText ? { getAriaValueText } : {})}
          />
        ))}
      </SliderPrimitive.Control>
      {marks && marks.length > 0 && orientation === "horizontal" ? (
        <SliderMarks marks={marks} min={min} max={max} format={format} locale={numberLocale} />
      ) : null}
    </SliderPrimitive.Root>
  )
}

/**
 * The knob: the Switch's thumb (its fill, inner ring and edge, a small lift), 20px
 * round, with a 28px hit area; it lifts under the pointer. The range input inside carries the value.
 */
function SliderThumb({ index, ...props }: Omit<SliderPrimitive.Thumb.Props, "className" | "render"> & { index: number }) {
  return (
    <SliderPrimitive.Thumb
      data-slot="slider-thumb"
      index={index}
      className={cn(
        // The Switch's thumb at its own height, 20px, so the two
        // read as one family.
        "relative block size-5 shrink-0 rounded-full bg-switch-thumb select-none",
        "shadow-[0_var(--slider-lift-y,1px)_var(--slider-lift-blur,3px)_0_var(--slider-lift,var(--soft-lift)),inset_0_var(--soft-edge-offset)_0_0_var(--switch-thumb-edge),inset_0_0_0_1px_var(--switch-thumb-ring)]",
        // Hover: the knob lifts. Its ring goes 22% → 32% and its
        // shadow deepens (2px down, 6px blur); on dark the fill steps up to gray-500
        // and the ring and top edge to 26% white. Tailwind's hover: sits inside
        // @media (hover: hover), so a tap on a phone leaves nothing raised. An
        // invalid knob keeps its red ring; a disabled one never lifts. No
        // transition yet, as every control.
        "not-group-data-disabled/slider:hover:[--slider-lift-y:2px] not-group-data-disabled/slider:hover:[--slider-lift-blur:6px]",
        "not-group-data-disabled/slider:hover:[--slider-lift:color-mix(in_oklab,var(--foreground)_14%,transparent)]",
        "not-data-invalid:not-group-data-disabled/slider:hover:[--switch-thumb-ring:color-mix(in_oklab,var(--foreground)_32%,transparent)]",
        // Not in forced colors: there the knob keeps the system Canvas (this selector
        // would outrank forced-colors:bg-[Canvas] below).
        "not-forced-colors:dark:not-group-data-disabled/slider:hover:bg-(--color-gray-500)",
        "dark:not-group-data-disabled/slider:hover:[--slider-lift:color-mix(in_oklab,var(--color-black)_45%,transparent)]",
        "dark:not-group-data-disabled/slider:hover:[--switch-thumb-edge:color-mix(in_oklab,var(--foreground)_26%,transparent)]",
        "dark:not-data-invalid:not-group-data-disabled/slider:hover:[--switch-thumb-ring:color-mix(in_oklab,var(--foreground)_26%,transparent)]",
        // 28px to aim at, around the 20px knob.
        "after:absolute after:-inset-1 after:content-['']",
        // Focus sits on the hidden range input inside; the knob draws the outline.
        "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-solid has-focus-visible:outline-ring",
        // Invalid (in a Field that failed validation) rings the knob and its focus
        // outline in --destructive, as Switch rings its thumb; FieldError says why.
        "data-invalid:[--switch-thumb-ring:var(--destructive)] data-invalid:has-focus-visible:outline-destructive",
        "forced-colors:forced-color-adjust-none forced-colors:bg-[Canvas] forced-colors:shadow-[inset_0_0_0_2px_CanvasText]",
        "forced-colors:has-focus-visible:outline-[CanvasText]",
        "forced-colors:group-data-disabled/slider:shadow-[inset_0_0_0_2px_GrayText]",
      )}
      {...props}
    />
  )
}

/**
 * Ticks and numbers under the track. Decoration only (aria-hidden): the range
 * input already tells a reader its value, minimum and maximum. The first and last
 * numbers sit flush with the ends, the others centred under their tick.
 */
function SliderMarks({
  marks,
  min,
  max,
  format,
  locale,
}: {
  marks: SliderMark[]
  min: number
  max: number
  format?: Intl.NumberFormatOptions
  locale?: Intl.LocalesArgument
}) {
  const span = max - min || 1

  return (
    <div aria-hidden data-slot="slider-marks" className="relative h-6 w-full basis-full">
      {marks.map((mark) => {
        const value = typeof mark === "number" ? mark : mark.value
        // A mark outside min–max would be pinned to an end under the wrong number.
        if (value < min || value > max) return null
        const label = typeof mark === "number" || mark.label === undefined ? formatNumber(value, locale, format) : mark.label
        const fraction = (value - min) / span
        const position = `calc(${THUMB_HALF} + (100% - 2 * ${THUMB_HALF}) * ${fraction})`
        const align = fraction === 0 ? "start" : fraction === 1 ? "end" : "center"
        return (
          <React.Fragment key={value}>
            <span
              data-slot="slider-tick"
              className="absolute top-0 h-1.5 w-px -translate-x-1/2 bg-muted-foreground/40 rtl:translate-x-1/2 forced-colors:bg-[CanvasText]"
              style={{ insetInlineStart: position }}
            />
            {label != null && label !== false ? (
              <span
                data-slot="slider-mark-label"
                className={cn(
                  "absolute top-2 font-mono text-caption whitespace-nowrap text-muted-foreground tabular-nums",
                  align === "center" && "-translate-x-1/2 rtl:translate-x-1/2",
                )}
                style={
                  align === "start" ? { insetInlineStart: 0 } : align === "end" ? { insetInlineEnd: 0 } : { insetInlineStart: position }
                }
              >
                {label}
              </span>
            ) : null}
          </React.Fragment>
        )
      })}
    </div>
  )
}

/** Names the slider. Base UI links it to every thumb with aria-labelledby. */
function SliderLabel({ className, ...props }: SliderPrimitive.Label.Props) {
  return (
    <SliderPrimitive.Label
      data-slot="slider-label"
      className={mergeClassName("text-label text-foreground", className)}
      {...props}
    />
  )
}

/**
 * The value as text at the end of the label's line, as Progress's: "40", or
 * "20 – 70" for a range; a function child writes your own.
 */
function SliderValue({ className, ...props }: SliderPrimitive.Value.Props) {
  return (
    <SliderPrimitive.Value
      data-slot="slider-value"
      className={mergeClassName("ms-auto font-mono text-body-sm text-muted-foreground tabular-nums", className)}
      {...props}
    />
  )
}

export { Slider, SliderLabel, SliderValue }
export type { SliderProps, SliderMark }
