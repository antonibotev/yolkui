"use client"

import * as React from "react"
import { OTPField as OTPFieldPrimitive } from "@base-ui/react/otp-field"

import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// a 1.5px line below 24px, so an icon you add from lucide-react matches.

// A verification code, one character a box: the six digits from a text message or
// an authenticator app. shadcn's parts and names on Base UI OTP Field, so pasted
// code works; each box is a real input.
//
//   <Field>
//     <FieldLabel>Verification code</FieldLabel>
//     <InputOTP maxLength={6}>
//       <InputOTPGroup>
//         <InputOTPSlot index={0} />
//         <InputOTPSlot index={1} />
//         <InputOTPSlot index={2} />
//       </InputOTPGroup>
//       <InputOTPSeparator />
//       <InputOTPGroup>
//         <InputOTPSlot index={3} />
//         <InputOTPSlot index={4} />
//         <InputOTPSlot index={5} />
//       </InputOTPGroup>
//     </InputOTP>
//   </Field>

// className may be a function of the state (Base UI's); cn() would drop it.
// Copied into each file, never added to lib/utils (a project installed earlier
// keeps its old utils, and an import of a new export would break it).
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

/** Patterns for `pattern`, under the names shadcn's examples import. */
const REGEXP_ONLY_DIGITS = "^\\d+$"
const REGEXP_ONLY_CHARS = "^[a-zA-Z]+$"
const REGEXP_ONLY_DIGITS_AND_CHARS = "^[a-zA-Z0-9]+$"

type InputOTPSize = "sm" | "default" | "lg"

type SlotLabel = (position: number, length: number) => string

const OTPContext = React.createContext<{ length: number; size: InputOTPSize; slotLabel: SlotLabel }>({
  length: 6,
  size: "default",
  slotLabel: (position, length) => `Character ${position} of ${length}`,
})

type InputOTPProps = Omit<OTPFieldPrimitive.Root.Props, "length"> & {
  /** How many characters the code has (shadcn's name). */
  maxLength?: number
  /** The same, under Base UI's name. One of the two is needed. */
  length?: number
  /**
   * A regular expression the characters must match, as a string (shadcn's prop):
   * `REGEXP_ONLY_DIGITS_AND_CHARS`. Without it the code is digits; `validationType`
   * is Base UI's way to say the same.
   */
  pattern?: string
  /** The size of each box, as Button's heights: 32 · 36 · 40. */
  size?: InputOTPSize
  /**
   * The name of each box after the first, for a screen reader: "Character 2 of 6"
   * by default. Pass your own to translate it. The first box takes the field's label.
   */
  slotLabel?: SlotLabel
}

// Development only: a code field with no label is announced as just "edit text".
// After a frame, once a Field has wired its label to the first box.
function useNameWarning(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const frame = requestAnimationFrame(() => {
      const first = ref.current?.querySelector<HTMLInputElement>("input[data-slot=input-otp-slot]")
      if (!first) return
      const named =
        (first.labels?.length ?? 0) > 0 || first.getAttribute("aria-label")?.trim() || first.getAttribute("aria-labelledby")?.trim()
      if (!named) console.warn("YolkUI InputOTP: it has no name. Put it in a Field with a FieldLabel, or give it an id and a label with htmlFor.", first)
    })
    return () => cancelAnimationFrame(frame)
  }, [ref])
}

/**
 * Holds the code. A paste fills every box, a digit moves on to the next box and
 * Backspace moves back. `onValueComplete` runs when the last box fills, and
 * `autoSubmit` submits the form around it then.
 */
function InputOTP({
  className,
  maxLength,
  length,
  pattern,
  size = "default",
  slotLabel,
  validationType,
  normalizeValue,
  inputMode,
  ref,
  ...props
}: InputOTPProps & { ref?: React.Ref<HTMLDivElement> }) {
  const count = length ?? maxLength ?? 6
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  useNameWarning(rootRef)
  const mergedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node
    },
    [ref],
  )
  const inherited = React.useContext(OTPContext)
  const value = React.useMemo(
    () => ({ length: count, size, slotLabel: slotLabel ?? inherited.slotLabel }),
    [count, size, slotLabel, inherited.slotLabel],
  )
  // shadcn's `pattern` tests the code; here each character is kept or dropped by it.
  const byPattern = React.useMemo(() => {
    if (!pattern) return undefined
    const allowed = new RegExp(pattern)
    return (text: string) => [...text].filter((character) => allowed.test(character)).join("")
  }, [pattern])
  return (
    <OTPContext.Provider value={value}>
      <OTPFieldPrimitive.Root
        ref={mergedRef}
        data-slot="input-otp"
        data-size={size}
        length={count}
        validationType={validationType ?? (byPattern ? "none" : undefined)}
        normalizeValue={normalizeValue ?? byPattern}
        inputMode={inputMode ?? (byPattern && !validationType ? "text" : undefined)}
        className={mergeClassName("flex w-fit max-w-full items-center gap-2", className)}
        {...props}
      />
    </OTPContext.Provider>
  )
}

/** A run of boxes, 8 apart. Split a long code into two groups with an InputOTPSeparator between them. */
function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="input-otp-group" className={cn("flex items-center gap-2", className)} {...props} />
}

const slotSize: Record<InputOTPSize, string> = {
  sm: "size-8",
  default: "size-9",
  lg: "size-10",
}

type InputOTPSlotProps = OTPFieldPrimitive.Input.Props & {
  /** The box's place in the code, from 0 (shadcn's prop). It names the box for a screen reader. */
  index?: number
}

/**
 * One box: a real input for one character, on Input's surface. The focused box
 * shows the field's outline; an invalid Field turns every box's ring red.
 */
function InputOTPSlot({ className, index, ...props }: InputOTPSlotProps) {
  const { length, size, slotLabel } = React.useContext(OTPContext)
  // The field's label names the first box; the others say where they are.
  const label = index !== undefined && index > 0 && props["aria-label"] === undefined ? { "aria-label": slotLabel(index + 1, length) } : {}
  return (
    <OTPFieldPrimitive.Input
      data-slot="input-otp-slot"
      {...label}
      className={mergeClassName(
        cn(
          "shrink-0 rounded-lg bg-soft text-center font-sans text-body font-medium text-foreground tabular-nums shadow-soft",
          slotSize[size],
          // Input's states, on the box itself: the ring darkens on hover, the outline
          // covers the ring on focus, red when invalid, muted when read-only.
          "outline-none outline-ring focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-solid",
          "enabled:not-read-only:not-aria-invalid:not-focus-visible:hover:shadow-soft-hover",
          "aria-invalid:shadow-soft-invalid aria-invalid:outline-destructive",
          "enabled:not-read-only:not-focus-visible:aria-invalid:hover:shadow-soft-invalid-hover",
          "disabled:cursor-not-allowed disabled:opacity-60",
          "read-only:bg-muted read-only:shadow-[inset_0_0_0_1px_var(--soft-ring)]",
          // Forced colors drops the ring, so a border keeps the box; GrayText when disabled.
          "forced-colors:border forced-colors:border-[CanvasText] forced-colors:disabled:border-[GrayText] forced-colors:disabled:text-[GrayText] forced-colors:disabled:opacity-100",
        ),
        className,
      )}
      {...props}
    />
  )
}

/** A short dash between two groups. It only splits the code for the eye, so a screen reader skips it. */
function InputOTPSeparator({ className, children, ...props }: OTPFieldPrimitive.Separator.Props) {
  return (
    <OTPFieldPrimitive.Separator
      data-slot="input-otp-separator"
      aria-hidden="true"
      className={mergeClassName("flex items-center text-muted-foreground", className)}
      {...props}
    >
      {children ?? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14" />
        </svg>
      )}
    </OTPFieldPrimitive.Separator>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator, REGEXP_ONLY_DIGITS, REGEXP_ONLY_CHARS, REGEXP_ONLY_DIGITS_AND_CHARS }
export type { InputOTPProps, InputOTPSlotProps }
