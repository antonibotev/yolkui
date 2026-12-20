"use client"

import * as React from "react"
import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// a 1.5px line below 24px, so an icon you add from lucide-react matches.

const ratingVariants = cva("flex w-fit items-center gap-0.5 font-sans", {
  variants: {
    size: {
      sm: "[--rating-size:--spacing(4)] [--rating-stroke:2.25]",
      default: "[--rating-size:--spacing(5)] [--rating-stroke:1.8]",
      lg: "[--rating-size:--spacing(6)] [--rating-stroke:2]",
    },
  },
  defaultVariants: { size: "default" },
})

const defaultValueLabel = (value: number, max: number, readOnly: boolean) => (readOnly ? `Rated ${value} out of ${max}` : `${value} ${value === 1 ? "star" : "stars"}`)

type RatingProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> &
  VariantProps<typeof ratingVariants> & {
    /** The score, when you hold it. `null` is no score. */
    value?: number | null
    /** The score at first. */
    defaultValue?: number | null
    /** Called with the new score, or `null` when it clears. */
    onValueChange?: (value: number | null) => void
    /** How many stars there are. */
    max?: number
    /** `0.5` lets a score end on half a star. */
    step?: 1 | 0.5
    /** A press on the chosen star, or Space on it, clears the score. */
    deselectable?: boolean
    /** Shows a score that cannot change, such as an average. Any number shows: 4.2 fills a fifth of the last star. */
    readOnly?: boolean
    /** The stars cannot change and the form gets nothing. They stay focusable, so a screen reader finds them. */
    disabled?: boolean
    /** The form stops until there is a score. */
    required?: boolean
    /** The name the score has in a form. */
    name?: string
    /** Names each star ("3 stars") and a read-only rating ("Rated 4.2 out of 5"). For another language, or another unit. */
    getValueLabel?: (value: number, max: number, readOnly: boolean) => string
    /** Your own icon in place of the star. The same icon draws the empty and the filled star. */
    icon?: React.ReactNode
  }

/**
 * A score picked from a row of stars. Each star is a radio, so the row works as a
 * radio group: one Tab stop, the arrow keys change the score, and a form gets it
 * under `name`.
 *
 * Name it with aria-label or aria-labelledby, or put it in a Field with a label.
 * With `readOnly` it is one image that a screen reader reads as "Rated 4.2 out of 5".
 */
function Rating({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  max = 5,
  step = 1,
  deselectable = false,
  readOnly = false,
  disabled = false,
  required = false,
  name,
  getValueLabel = defaultValueLabel,
  icon,
  size,
  className,
  ...props
}: RatingProps) {
  const [own, setOwn] = React.useState(defaultValue)
  const value = valueProp === undefined ? own : valueProp
  // The score under the pointer, shown in place of the real one until the pointer leaves.
  const [preview, setPreview] = React.useState<number | null>(null)
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  // Space cleared the score: the press that Base UI makes of the same key must not pick it again.
  const cleared = React.useRef(false)
  // After a clear the pointer is still on the star: no preview until it leaves, or the star would look chosen.
  const quiet = React.useRef(false)
  const clear = () => {
    quiet.current = true
    setPreview(null)
    change(null)
  }

  const change = (next: number | null) => {
    if (valueProp === undefined) setOwn(next)
    onValueChange?.(next)
  }

  // A disabled rating submits nothing. Its radios stay read-only to Base UI, which keeps them focusable.
  React.useLayoutEffect(() => {
    for (const input of rootRef.current?.querySelectorAll<HTMLInputElement>("input[type=radio]") ?? []) input.disabled = disabled
  })

  // Nothing names the rating: a screen reader says "radio group" and a list of stars.
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production" || readOnly) return
    const frame = requestAnimationFrame(() => {
      const root = rootRef.current
      if (root && !root.hasAttribute("aria-label") && !root.hasAttribute("aria-labelledby")) {
        console.warn('Rating: give it a name with aria-label or aria-labelledby, or put it in a Field with a FieldLabel: <Rating aria-label="Your rating" />.')
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [readOnly])

  const shown = preview ?? value ?? 0
  const stars = Array.from({ length: max }, (_, index) => index + 1)
  const star = (index: number, children?: React.ReactNode) => {
    const fill = Math.min(1, Math.max(0, shown - (index - 1)))
    return (
      <span
        key={index}
        data-slot="rating-item"
        {...(fill === 1 && { "data-filled": "" })}
        {...(fill > 0 && fill < 1 && { "data-partial": "" })}
        style={{ "--rating-fill": fill } as React.CSSProperties}
        className={cn(
          "relative block size-(--rating-size) shrink-0 text-input",
          "[&_svg]:block [&_svg]:size-full [&_svg]:[stroke-width:var(--rating-stroke)]",
          // A star with a half shows focus as a whole, whichever half has it.
          "has-focus-visible:rounded-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-focus-visible:outline-solid",
        )}
      >
        <StarIcon icon={icon} />
        {/* The filled star, cut to the part of this star the score covers. It fills from the side the text starts on. */}
        <span aria-hidden="true" className="absolute inset-y-0 start-0 w-[calc(var(--rating-fill)*100%)] overflow-hidden text-foreground forced-colors:text-[Highlight]">
          <span className="block size-(--rating-size) [&_svg]:fill-current">
            <StarIcon icon={icon} />
          </span>
        </span>
        {children}
      </span>
    )
  }

  if (readOnly) {
    return (
      <div
        ref={rootRef}
        role="img"
        aria-label={getValueLabel(value ?? 0, max, true)}
        data-slot="rating"
        data-readonly=""
        className={cn(ratingVariants({ size }), className)}
        {...props}
      >
        {stars.map((index) => star(index))}
      </div>
    )
  }

  const scores = (index: number) => (step === 0.5 ? [index - 0.5, index] : [index])

  return (
    <RadioGroupPrimitive<string>
      ref={rootRef}
      data-slot="rating"
      name={name}
      required={required}
      readOnly={disabled}
      value={value === null ? "" : String(value)}
      onValueChange={(next) => change(next === "" ? null : Number(next))}
      {...(disabled && { "aria-disabled": true, "data-disabled": "" })}
      className={cn(ratingVariants({ size }), "data-disabled:cursor-not-allowed data-disabled:opacity-60 forced-colors:data-disabled:opacity-100", className)}
      onPointerLeave={() => {
        quiet.current = false
        setPreview(null)
      }}
      {...(props as Omit<typeof props, "dir">)}
    >
      {stars.map((index) =>
        star(
          index,
          scores(index).map((score, part, parts) => (
            <RadioPrimitive.Root
              key={score}
              value={String(score)}
              data-slot="rating-radio"
              aria-label={getValueLabel(score, max, false)}
              {...(disabled && { "aria-disabled": true })}
              className={cn(
                "absolute inset-y-0 cursor-pointer outline-none aria-disabled:cursor-not-allowed",
                parts.length === 1 ? "inset-x-0" : part === 0 ? "start-0 w-1/2" : "end-0 w-1/2",
              )}
              // A mouse shows the score it would pick. A finger picks at once, so it previews nothing.
              onPointerMove={(event) => {
                if (event.pointerType === "mouse" && !disabled && !quiet.current && preview !== score) setPreview(score)
              }}
              onClick={(event) => {
                if (cleared.current) {
                  cleared.current = false
                  event.preventDefault()
                  return
                }
                if (disabled || !deselectable || score !== value) return
                // Base UI would keep a checked radio checked: clear it here.
                event.preventDefault()
                clear()
              }}
              onKeyUp={() => {
                // Past the key's own press, if it made one.
                setTimeout(() => {
                  cleared.current = false
                })
              }}
              onKeyDown={(event) => {
                if (event.key !== " " || disabled || !deselectable || score !== value) return
                event.preventDefault()
                cleared.current = true
                clear()
              }}
            />
          )),
        ),
      )}
    </RadioGroupPrimitive>
  )
}

// Lucide "star". Your own icon draws in its place.
function StarIcon({ icon }: { icon?: React.ReactNode }) {
  return (
    icon ?? (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
      </svg>
    )
  )
}

export { Rating }
