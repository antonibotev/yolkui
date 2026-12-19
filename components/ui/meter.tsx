"use client"

import * as React from "react"
import { Meter as MeterPrimitive } from "@base-ui/react/meter"

import { cn } from "@/lib/utils"

// A level inside a known range: storage used, battery, a score. Not for a task
// that moves toward its end: that is Progress, which a screen reader announces
// differently. Progress's parts and look under Meter's names.
//
//   <Meter value={18.4} max={50}>
//     <MeterLabel>Storage</MeterLabel>
//     <MeterValue />
//   </Meter>

/**
 * Lets a part's className be a function of Base UI's state, as Base UI allows.
 * Copied into each component file so it installs alone, even into a project whose
 * utils predate it.
 */
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

/**
 * The fill's colour by tone, Progress's. The track stays --muted. The page sets a
 * tone when a level means something (nearly full, nearly empty): the meter does
 * not know which end of its range is the good one. Every fill keeps 3:1 against
 * the track and the page.
 */
// Two solid tokens fall under 3:1 against the --muted track, orange-500 warning on
// light and blue-600 accent on dark, so those two fills move 30% toward their
// tone's text colour, in both themes.
const toneClassName = {
  neutral: "[--meter-fill:var(--color-primary)]",
  accent: "[--meter-fill:color-mix(in_oklab,var(--color-accent-primary),var(--color-accent-subtle-foreground)_30%)]",
  success: "[--meter-fill:var(--color-success)]",
  info: "[--meter-fill:var(--color-info)]",
  warning: "[--meter-fill:color-mix(in_oklab,var(--color-warning),var(--color-warning-subtle-foreground)_30%)]",
  destructive: "[--meter-fill:var(--color-destructive)]",
} as const

type MeterTone = keyof typeof toneClassName

/**
 * In development, warns once when the meter has no name: a reader hears "meter,
 * 37%" with nothing to say what it measures. Checked one frame after mount, so
 * Base UI has linked a MeterLabel through aria-labelledby.
 */
function useNameWarning(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const frame = requestAnimationFrame(() => {
      const meter = ref.current
      if (!meter) return
      const labelledBy = (meter.getAttribute("aria-labelledby") ?? "")
        .split(/\s+/)
        .map((id) => (id ? (document.getElementById(id)?.textContent?.trim() ?? "") : ""))
        .join("")
      if (!meter.getAttribute("aria-label")?.trim() && !labelledBy) {
        console.warn("YolkUI Meter: it has no name. Put a MeterLabel inside it, or pass aria-label.", meter)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [ref])
}

interface MeterProps extends MeterPrimitive.Root.Props {
  /** The fill's colour. `neutral` by default; set one when the level means something, and say it in words too. */
  tone?: MeterTone
}

/**
 * The level and its range: `value` between `min` and `max` (0 and 100 by
 * default). MeterLabel and MeterValue go inside, the bar follows them.
 */
function Meter({ className, children, tone = "neutral", ref, ...props }: MeterProps & { ref?: React.Ref<HTMLDivElement> }) {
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

  return (
    <MeterPrimitive.Root
      ref={mergedRef}
      data-slot="meter"
      data-tone={tone}
      className={mergeClassName(
        cn(
          // The label and the value share the first line, the bar takes the whole
          // second one, 8 below.
          "group/meter flex w-full flex-wrap items-center gap-x-3 gap-y-2",
          toneClassName[tone] ?? toneClassName.neutral,
        ),
        className,
      )}
      {...props}
    >
      {children}
      <MeterTrack>
        <MeterIndicator />
      </MeterTrack>
    </MeterPrimitive.Root>
  )
}

/** The 4px bar behind the fill. */
function MeterTrack({ className, ...props }: MeterPrimitive.Track.Props) {
  return (
    <MeterPrimitive.Track
      data-slot="meter-track"
      className={mergeClassName(
        cn(
          "relative flex h-1 w-full basis-full items-center overflow-hidden rounded-full bg-muted",
          // Forced colors paint every fill as the page, so the track takes a
          // CanvasText outline and the fill below keeps CanvasText.
          "forced-colors:outline-1 forced-colors:outline-solid forced-colors:outline-[CanvasText]",
        ),
        className,
      )}
      {...props}
    />
  )
}

/** The fill. Base UI sets its width from the value; it grows smoothly to a new one. */
function MeterIndicator({ className, ...props }: MeterPrimitive.Indicator.Props) {
  return (
    <MeterPrimitive.Indicator
      data-slot="meter-indicator"
      className={mergeClassName(
        cn(
          "h-full bg-(color:--meter-fill)",
          "transition-[width] duration-300 ease-out motion-reduce:transition-none",
          "forced-colors:bg-[CanvasText] forced-colors:forced-color-adjust-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

/** Names the meter. Base UI links it with aria-labelledby. */
function MeterLabel({ className, ...props }: MeterPrimitive.Label.Props) {
  return <MeterPrimitive.Label data-slot="meter-label" className={mergeClassName("text-label text-foreground", className)} {...props} />
}

/**
 * The value as text, "37%" by default (Base UI formats it with Intl; `format` and
 * `locale` on Meter change that). A function child writes your own, e.g.
 * `{(formatted, value) => `${value} of 50 GB`}`.
 */
function MeterValue({ className, ...props }: MeterPrimitive.Value.Props) {
  return (
    <MeterPrimitive.Value
      data-slot="meter-value"
      className={mergeClassName("ms-auto font-mono text-body-sm text-muted-foreground tabular-nums", className)}
      {...props}
    />
  )
}

export { Meter, MeterTrack, MeterIndicator, MeterLabel, MeterValue }
export type { MeterProps, MeterTone }
