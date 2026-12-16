"use client"

import * as React from "react"
import { Progress as ProgressPrimitive } from "@base-ui/react/progress"

import { cn } from "@/lib/utils"

/**
 * Lets a part's className be a function of Base UI's state, as Base UI allows.
 * Copied into each component file so it installs alone, even into a project whose
 * utils predate it.
 */
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

/**
 * The fill's colour by tone. The track stays --muted; the page sets a tone when it
 * knows how the task ended (the bar never turns green on its own: a full bar is not
 * always a good one). Every fill keeps 3:1 against the track and the page.
 */
// Two solid tokens fall under 3:1 against the --muted track, orange-500 warning on
// light (2.6:1) and blue-600 accent on dark (2.8:1), so those two fills move 30%
// toward their tone's text colour, in both themes: 3.4:1 and 4.0:1 (the contrast
// test checks every tone).
const toneClassName = {
  neutral: "[--progress-fill:var(--color-primary)]",
  accent: "[--progress-fill:color-mix(in_oklab,var(--color-accent-primary),var(--color-accent-subtle-foreground)_30%)]",
  success: "[--progress-fill:var(--color-success)]",
  info: "[--progress-fill:var(--color-info)]",
  warning: "[--progress-fill:color-mix(in_oklab,var(--color-warning),var(--color-warning-subtle-foreground)_30%)]",
  destructive: "[--progress-fill:var(--color-destructive)]",
} as const

type ProgressTone = keyof typeof toneClassName

/**
 * The sliding piece of an indeterminate bar. A component file installs alone, so
 * the keyframes travel with it: React 19 hoists this <style> into the head once,
 * however many bars are on the page. It moves `translate`, which the browser runs on
 * the compositor: the piece keeps sliding while the page's own script is busy, which
 * is when an indeterminate bar is on screen (animating inset-inline-start ran on the
 * main thread and stalled with it). The piece is a third of the track and rests in
 * its middle, so -200% to 200% of its own width carries it from just before the
 * start to just past the end; --progress-direction is -1 under dir="rtl", so it runs
 * right to left there. Resting in the middle matters: where the keyframes cannot
 * load (a strict Content-Security-Policy without our nonce), a piece resting at the
 * start would look exactly like a bar at 33%, a wrong amount; in the middle, apart
 * from both ends, it never reads as one.
 * Under reduced motion it does not travel: it fades between full and 30%, 2s a
 * breath, so it still says "working" (a change of opacity is not motion).
 */
const indeterminateKeyframes =
  "@keyframes yolk-progress-indeterminate{from{translate:calc(-200% * var(--progress-direction,1)) 0}to{translate:calc(200% * var(--progress-direction,1)) 0}}" +
  "@keyframes yolk-progress-pulse{50%{opacity:0.3}}"

/**
 * In development, warns once when the bar has no name: a reader hears "progress
 * bar, 56%" with nothing to say what is progressing. Checked one frame after mount,
 * so Base UI has linked a ProgressLabel through aria-labelledby.
 */
function useNameWarning(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const frame = requestAnimationFrame(() => {
      const bar = ref.current
      if (!bar) return
      const labelledBy = (bar.getAttribute("aria-labelledby") ?? "")
        .split(/\s+/)
        .map((id) => (id ? (document.getElementById(id)?.textContent?.trim() ?? "") : ""))
        .join("")
      if (!bar.getAttribute("aria-label")?.trim() && !labelledBy) {
        console.warn(
          "YolkUI Progress: the bar has no name. Put a ProgressLabel inside it, or pass aria-label.",
          bar,
        )
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [ref])
}

interface ProgressProps extends ProgressPrimitive.Root.Props {
  /** The fill's colour. `neutral` by default; set `success` or `destructive` when the task has ended. */
  tone?: ProgressTone
  /**
   * The page's Content-Security-Policy nonce, for a site that blocks styles written
   * into the page. It goes on the <style> that carries the indeterminate animation.
   */
  nonce?: string
}

/**
 * How much of a task is done. The page sets `value` (0–100 by default; `min` and
 * `max` change the range); `value={null}` means work is going on and nobody knows
 * for how long. ProgressLabel and ProgressValue go inside, the bar follows them.
 */
function Progress({ className, children, tone = "neutral", nonce, ref, ...props }: ProgressProps & { ref?: React.Ref<HTMLDivElement> }) {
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
    <ProgressPrimitive.Root
      ref={mergedRef}
      data-slot="progress"
      data-tone={tone}
      className={mergeClassName(
        cn(
          // The label and the value share the first line, the bar takes the whole
          // second one, 8 below: shadcn's flex-wrap, with our spacing.
          "group/progress flex w-full flex-wrap items-center gap-x-3 gap-y-2",
          toneClassName[tone] ?? toneClassName.neutral,
        ),
        className,
      )}
      {...props}
    >
      {children}
      <ProgressTrack>
        <ProgressIndicator nonce={nonce} />
      </ProgressTrack>
    </ProgressPrimitive.Root>
  )
}

/** The 4px bar behind the fill. */
function ProgressTrack({ className, ...props }: ProgressPrimitive.Track.Props) {
  return (
    <ProgressPrimitive.Track
      data-slot="progress-track"
      className={mergeClassName(
        cn(
          "relative flex h-1 w-full basis-full items-center overflow-hidden rounded-full bg-muted",
          // Forced colors (Windows High Contrast) paint every fill as the page, so the
          // track takes a CanvasText outline (an outline survives, a box-shadow would
          // not) and the fill below keeps CanvasText.
          "forced-colors:outline-1 forced-colors:outline-solid forced-colors:outline-[CanvasText]",
        ),
        className,
      )}
      {...props}
    />
  )
}

/**
 * The fill. Base UI sets its width from the value. With `value={null}` a third of
 * the bar slides from the start to the end, about 1.5s a lap; under reduced motion
 * it stays in the middle and fades in and out.
 */
function ProgressIndicator({ className, nonce, ...props }: ProgressPrimitive.Indicator.Props & { nonce?: string }) {
  return (
    <>
      <style href="yolk-progress-indeterminate" precedence="default" nonce={nonce}>
        {indeterminateKeyframes}
      </style>
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={mergeClassName(
          cn(
            "h-full bg-(color:--progress-fill)",
            // The fill grows smoothly to a new value: an indicator that slides is one of
            // the exceptions to "no transitions on controls yet". Not under reduced motion.
            "transition-[width] duration-300 ease-out motion-reduce:transition-none",
            // Indeterminate: a floating piece, rounded at both ends, resting in the middle.
            "data-indeterminate:absolute data-indeterminate:inset-y-0 data-indeterminate:start-1/3 data-indeterminate:w-1/3 data-indeterminate:rounded-full",
            "data-indeterminate:animate-[yolk-progress-indeterminate_1.5s_ease-in-out_infinite] rtl:[--progress-direction:-1]",
            "motion-reduce:data-indeterminate:animate-[yolk-progress-pulse_2s_ease-in-out_infinite]",
            "forced-colors:bg-[CanvasText] forced-colors:forced-color-adjust-none",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

/** Names the bar. Base UI links it to the bar with aria-labelledby. */
function ProgressLabel({ className, ...props }: ProgressPrimitive.Label.Props) {
  return (
    <ProgressPrimitive.Label
      data-slot="progress-label"
      className={mergeClassName(
        cn(
          // Our type roles, one utility each, as every component (Label is text-label).
          "text-label text-foreground",
          // A failed task says so in its label's colour too; the
          // words still carry it, colour is never the only sign.
          "group-data-[tone=destructive]/progress:text-destructive-subtle-foreground",
        ),
        className,
      )}
      {...props}
    />
  )
}

/**
 * The value as text, "56%" by default (Base UI formats it with Intl, `format` and
 * `locale` on Progress change that); a function child writes your own, e.g.
 * `{(formatted, value) => `${value} of 40 MB`}`. Empty when indeterminate.
 */
function ProgressValue({ className, ...props }: ProgressPrimitive.Value.Props) {
  return (
    <ProgressPrimitive.Value
      data-slot="progress-value"
      className={mergeClassName("ms-auto font-mono text-body-sm text-muted-foreground tabular-nums", className)}
      {...props}
    />
  )
}

export { Progress, ProgressTrack, ProgressIndicator, ProgressLabel, ProgressValue }
export type { ProgressProps, ProgressTone }
