"use client"

import * as React from "react"
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ButtonGroupSeparator, buttonGroupVariants } from "@/components/ui/button-group"
import { InputGroup } from "@/components/ui/input-group"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// a 1.5px line below 24px, so an icon you add from lucide-react matches.

// A field for a number, with a button on each side to step it down and up: a
// quantity, a count of guests, a price. It is a Button Group of two soft buttons
// around a field, so it sits beside every other control at the same height.
//
//   <Field>
//     <FieldLabel>Guests</FieldLabel>
//     <NumberField defaultValue={2} min={1} max={8}>
//       <NumberFieldGroup>
//         <NumberFieldDecrement />
//         <NumberFieldInput />
//         <NumberFieldIncrement />
//       </NumberFieldGroup>
//     </NumberField>
//   </Field>
//
// Typing, the arrow keys, Home and End all work in the field; the buttons are for
// a pointer and are not Tab stops.

// className may be a function of the state (Base UI's); cn() would drop it.
// Copied into each file, never added to lib/utils (a project installed earlier
// keeps its old utils, and an import of a new export would break it).
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

type NumberFieldSize = "xs" | "sm" | "default" | "lg"

const SizeContext = React.createContext<NumberFieldSize>("default")

const buttonSize = { xs: "icon-xs", sm: "icon-sm", default: "icon", lg: "icon-lg" } as const

type NumberFieldProps = NumberFieldPrimitive.Root.Props & {
  /** The height of the field and its buttons, as Button's: 28 · 32 · 36 · 40. */
  size?: NumberFieldSize
}

/**
 * Holds the value and its rules: `min`, `max`, `step`, and `format` for a
 * currency, a percent or a unit. As wide as its container; `className="w-40"`
 * makes it narrower.
 */
function NumberField({ className, size = "default", ...props }: NumberFieldProps) {
  return (
    <SizeContext.Provider value={size}>
      <NumberFieldPrimitive.Root
        data-slot="number-field"
        data-size={size}
        className={mergeClassName("flex w-full min-w-0 flex-col items-start gap-2", className)}
        {...props}
      />
    </SizeContext.Provider>
  )
}

/**
 * The buttons and the field, joined. It draws a line between each two parts, so
 * the parts can come in any order: both buttons at the end work too.
 */
function NumberFieldGroup({ className, children, ...props }: NumberFieldPrimitive.Group.Props) {
  const parts = React.Children.toArray(children)
  return (
    <NumberFieldPrimitive.Group
      data-slot="number-field-group"
      // Button Group's joins without its element: that one asks for a name of its
      // own, and here the field's label already says what the group is.
      data-orientation="horizontal"
      className={mergeClassName(cn(buttonGroupVariants({ orientation: "horizontal" }), "w-full"), className)}
      {...props}
    >
      {parts.map((part, index) => (
        <React.Fragment key={index}>
          {index > 0 ? <ButtonGroupSeparator /> : null}
          {part}
        </React.Fragment>
      ))}
    </NumberFieldPrimitive.Group>
  )
}

const stepperClassName = "shrink-0"

/**
 * Steps the value down. Held, it keeps stepping. It leaves the Tab order (the
 * arrow keys do the same in the field) and dims at `min`. Its name is "Decrease";
 * pass `aria-label` to translate it.
 */
function NumberFieldDecrement({ className, children, ...props }: NumberFieldPrimitive.Decrement.Props) {
  const size = React.useContext(SizeContext)
  return (
    <NumberFieldPrimitive.Decrement
      data-step="decrement"
      render={<Button variant="soft" size={buttonSize[size]} />}
      className={mergeClassName(stepperClassName, className)}
      {...props}
    >
      {children ?? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12h14" />
        </svg>
      )}
    </NumberFieldPrimitive.Decrement>
  )
}

/** Steps the value up, as NumberFieldDecrement steps it down. Its name is "Increase". */
function NumberFieldIncrement({ className, children, ...props }: NumberFieldPrimitive.Increment.Props) {
  const size = React.useContext(SizeContext)
  return (
    <NumberFieldPrimitive.Increment
      data-step="increment"
      render={<Button variant="soft" size={buttonSize[size]} />}
      className={mergeClassName(stepperClassName, className)}
      {...props}
    >
      {children ?? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12h14" />
          <path d="M12 5v14" />
        </svg>
      )}
    </NumberFieldPrimitive.Increment>
  )
}

// Development only: a field with no label is announced as just "Number field".
// After a frame, once a Field has wired its label.
function useNameWarning(ref: React.RefObject<HTMLInputElement | null>) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const frame = requestAnimationFrame(() => {
      const node = ref.current
      if (!node) return
      const named =
        (node.labels?.length ?? 0) > 0 || node.getAttribute("aria-label")?.trim() || node.getAttribute("aria-labelledby")?.trim()
      if (!named) console.warn("YolkUI NumberFieldInput: it has no name. Put the NumberField in a Field with a FieldLabel, or give it an aria-label.", node)
    })
    return () => cancelAnimationFrame(frame)
  }, [ref])
}

/**
 * The field itself, on Input's surface. The number is centred between the buttons
 * and its digits keep one width, so the field does not shift as the value changes.
 */
function NumberFieldInput({ className, ref, ...props }: NumberFieldPrimitive.Input.Props & { ref?: React.Ref<HTMLInputElement> }) {
  const size = React.useContext(SizeContext)
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  useNameWarning(inputRef)
  const mergedRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLInputElement | null>).current = node
    },
    [ref],
  )
  return (
    <InputGroup size={size} data-number-field="">
      <NumberFieldPrimitive.Input
        ref={mergedRef}
        data-slot="number-field-input"
        className={mergeClassName(
          cn(
            // Input's control: no surface of its own, the type size of the field, and
            // a percentage width so the field can shrink in a narrow column.
            "h-[calc(100%-2px)] w-full min-w-0 flex-1 bg-transparent text-center text-foreground tabular-nums outline-none",
            "placeholder:text-muted-foreground disabled:cursor-not-allowed",
          ),
          className,
        )}
        {...props}
      />
    </InputGroup>
  )
}

/**
 * A label that changes the value as a pointer drags it sideways, as in a design
 * tool: wrap the label's text in it. The pointer turns into a two-way arrow.
 */
function NumberFieldScrubArea({ className, children, ...props }: NumberFieldPrimitive.ScrubArea.Props) {
  return (
    <NumberFieldPrimitive.ScrubArea
      data-slot="number-field-scrub-area"
      className={mergeClassName("cursor-ew-resize select-none", className)}
      {...props}
    >
      {children}
      {/* The pointer is locked while dragging, so the browser draws none: this one stands in. */}
      <NumberFieldPrimitive.ScrubAreaCursor data-slot="number-field-scrub-area-cursor" className="drop-shadow-[0_1px_1px_rgb(0_0_0/0.25)]">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="text-foreground"
        >
          <path d="m18 8 4 4-4 4" />
          <path d="M2 12h20" />
          <path d="m6 8-4 4 4 4" />
        </svg>
      </NumberFieldPrimitive.ScrubAreaCursor>
    </NumberFieldPrimitive.ScrubArea>
  )
}

export { NumberField, NumberFieldGroup, NumberFieldDecrement, NumberFieldIncrement, NumberFieldInput, NumberFieldScrubArea }
export type { NumberFieldProps }
