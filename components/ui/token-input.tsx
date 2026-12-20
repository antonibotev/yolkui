"use client"

import * as React from "react"
import { Input as BaseInput } from "@base-ui/react/input"
import type { VariantProps } from "class-variance-authority"

import { inputGroupVariants } from "@/components/ui/input-group"
import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// a 1.5px line below 24px, so an icon you add from lucide-react matches.

const surface = {
  xs: "min-h-7 gap-1 px-1 py-1",
  sm: "min-h-8 gap-1 px-1.5 py-1.5",
  default: "min-h-9 gap-1.25 px-1.5 py-1.5",
  lg: "min-h-10 gap-1.25 px-2 py-2",
} as const

type TokenInputProps = Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "size"> &
  Pick<VariantProps<typeof inputGroupVariants>, "size"> & {
    /** The tokens, when you hold them. */
    value?: string[]
    /** The tokens at first. */
    defaultValue?: string[]
    /** Called with every token after each change. */
    onValueChange?: (value: string[]) => void
    /** The keys that turn the typed text into a token, beside Enter. Pasted text splits on them too, and on new lines. */
    delimiters?: string[]
    /** The most tokens the field takes. More typing adds nothing. */
    max?: number
    /** Lets the same text be a token twice. */
    allowDuplicates?: boolean
    /** Says no to a token: return false, and the text stays in the field. */
    validate?: (token: string, value: string[]) => boolean
    /** Names each remove button for a screen reader. For another language. */
    getRemoveLabel?: (token: string) => string
    /** What a screen reader hears after a change. For another language. */
    getAnnouncement?: (token: string, change: "added" | "removed") => string
    /** A class for the frame around the tokens and the text. `className` goes to the text input. */
    containerClassName?: string
  }

/**
 * A text field that holds tokens: tags, email addresses, people. Type and press
 * Enter or a comma to make a token; Backspace in the empty field steps back onto
 * the last one, and Backspace again removes it.
 *
 * It is an input, so name it as one: aria-label, or a Field with a FieldLabel.
 * With `name` a form gets each token under that name.
 */
function TokenInput({
  value: valueProp,
  defaultValue,
  onValueChange,
  delimiters = [","],
  max,
  allowDuplicates = false,
  validate,
  getRemoveLabel = (token) => `Remove ${token}`,
  getAnnouncement = (token, change) => `${token} ${change}`,
  size,
  name,
  disabled,
  readOnly,
  className,
  containerClassName,
  onKeyDown,
  onPaste,
  onBlur,
  ...props
}: TokenInputProps) {
  const [own, setOwn] = React.useState(defaultValue ?? [])
  const tokens = valueProp ?? own
  const [text, setText] = React.useState("")
  const [announcement, setAnnouncement] = React.useState("")
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const locked = disabled || readOnly
  const small = size === "xs" || size === "sm"

  // Nothing names the field: a screen reader says "edit text" and no more.
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const frame = requestAnimationFrame(() => {
      const input = inputRef.current
      if (input && !input.hasAttribute("aria-label") && !input.hasAttribute("aria-labelledby") && !input.labels?.length) {
        console.warn('TokenInput: give it a name with aria-label, or put it in a Field with a FieldLabel: <TokenInput aria-label="Tags" />.')
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  const change = (next: string[]) => {
    if (valueProp === undefined) setOwn(next)
    onValueChange?.(next)
  }

  // Adds each piece that is new, allowed and within the limit. Returns whether any went in.
  const add = (pieces: string[]) => {
    let next = tokens
    let last = ""
    for (const piece of pieces.map((raw) => raw.trim()).filter(Boolean)) {
      if (max !== undefined && next.length >= max) break
      if (!allowDuplicates && next.includes(piece)) continue
      if (validate && !validate(piece, next)) continue
      next = [...next, piece]
      last = piece
    }
    if (next === tokens) return false
    change(next)
    setAnnouncement(getAnnouncement(last, "added"))
    return true
  }

  const removeButtons = () => [...(rootRef.current?.querySelectorAll<HTMLButtonElement>("[data-slot=token-input-remove]") ?? [])]

  const remove = (index: number) => {
    if (locked) return
    const buttons = removeButtons()
    // Focus goes to the token that takes this one's place, or back to the text.
    const next = buttons[index + 1] ?? buttons[index - 1]
    setAnnouncement(getAnnouncement(tokens[index], "removed"))
    change(tokens.filter((_, other) => other !== index))
    if (buttons[index] === document.activeElement) (next ?? inputRef.current)?.focus()
  }

  const split = (pasted: string) => pasted.split(new RegExp(`[\\n\\r${delimiters.map((mark) => mark.replace(/[\\\]^-]/g, "\\$&")).join("")}]`))

  return (
    <div
      ref={rootRef}
      data-slot="token-input"
      data-size={size ?? "default"}
      className={cn(inputGroupVariants({ size }), "h-auto flex-wrap", surface[size ?? "default"], containerClassName)}
      // A press on the frame or between the tokens goes to the text.
      onMouseDown={(event) => {
        if ((event.target as HTMLElement).closest("input, button")) return
        event.preventDefault()
        inputRef.current?.focus()
      }}
    >
      {tokens.length > 0 ? (
        // display: contents keeps the tokens on the frame's own wrapping row; the list role says so, since browsers drop it for such a list.
        <ul role="list" data-slot="token-input-list" className="contents">
          {tokens.map((token, index) => (
            <li
              key={`${token}-${index}`}
              data-slot="token-input-token"
              // The chip of a Combobox: the neutral fill with a faint ring, and the × behind a
              // full-height line. The ring is on ::after, over the ×'s hover fill.
              className={cn(
                "relative flex h-6 max-w-full min-w-0 items-stretch overflow-hidden rounded-sm bg-secondary text-caption font-medium text-secondary-foreground",
                "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:inset-ring after:inset-ring-secondary-foreground/7 dark:after:inset-ring-secondary-foreground/10",
                // The × takes the focus and the whole token shows it.
                "outline-ring has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-2 has-[button:focus-visible]:outline-solid",
                "forced-colors:border forced-colors:border-[CanvasText]",
                small && "h-5",
              )}
            >
              <span className={cn("flex min-w-0 items-center truncate px-2", small && "px-1.5")}>
                <span className="truncate">{token}</span>
              </span>
              {locked ? null : (
                <button
                  type="button"
                  data-slot="token-input-remove"
                  aria-label={getRemoveLabel(token)}
                  // The text field is the one Tab stop. The arrow keys reach the tokens from it.
                  tabIndex={-1}
                  className={cn(
                    // As wide as the token is high, plus the 1px line, so the glyph sits the same distance from every side.
                    "flex w-[calc(--spacing(6)+1px)] shrink-0 cursor-pointer items-center justify-center border-s border-secondary-foreground/7 text-muted-foreground outline-none dark:border-secondary-foreground/10",
                    "hover:bg-secondary-hover hover:text-foreground active:bg-secondary-active forced-colors:border-[CanvasText]",
                    small && "w-[calc(--spacing(5)+1px)]",
                  )}
                  onClick={() => remove(index)}
                  onKeyDown={(event) => {
                    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
                    const buttons = removeButtons()
                    const before = rtl ? "ArrowRight" : "ArrowLeft"
                    const after = rtl ? "ArrowLeft" : "ArrowRight"
                    if (event.key === "Backspace" || event.key === "Delete") {
                      event.preventDefault()
                      remove(index)
                    } else if (event.key === before) {
                      event.preventDefault()
                      buttons[index - 1]?.focus()
                    } else if (event.key === after) {
                      event.preventDefault()
                      ;(buttons[index + 1] ?? inputRef.current)?.focus()
                    } else if (event.key === "Home") {
                      event.preventDefault()
                      buttons[0]?.focus()
                    } else if (event.key === "End") {
                      event.preventDefault()
                      inputRef.current?.focus()
                    }
                  }}
                >
                  {/* Lucide "x" */}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-3">
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : null}
      {/* Base UI's Input, so a Field around it names it, describes it and passes it its state. */}
      <BaseInput
        ref={inputRef}
        data-slot="token-input-input"
        type="text"
        autoComplete="off"
        disabled={disabled}
        readOnly={readOnly}
        value={text}
        onValueChange={(next) => setText(next)}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          // An input method is still composing the text: its Enter is not ours.
          if (event.defaultPrevented || event.nativeEvent.isComposing || event.keyCode === 229) return
          const input = event.currentTarget
          const atStart = input.selectionStart === 0 && input.selectionEnd === 0
          const rtl = getComputedStyle(input).direction === "rtl"
          if (event.key === "Enter" || delimiters.includes(event.key)) {
            if (!text.trim()) {
              // Enter in an empty field still submits a form; a comma types nothing.
              if (event.key !== "Enter") event.preventDefault()
              return
            }
            event.preventDefault()
            if (!locked && add([text])) setText("")
          } else if ((event.key === "Backspace" || event.key === (rtl ? "ArrowRight" : "ArrowLeft")) && atStart && tokens.length) {
            // One press steps onto the last token; the next one, there, removes it.
            const buttons = removeButtons()
            if (!buttons.length) return
            event.preventDefault()
            buttons.at(-1)?.focus()
          }
        }}
        onPaste={(event) => {
          onPaste?.(event)
          if (event.defaultPrevented || locked) return
          const pieces = split(event.clipboardData.getData("text"))
          if (pieces.length < 2) return
          event.preventDefault()
          add(pieces)
        }}
        onBlur={(event) => {
          onBlur?.(event)
          // Text left in the field becomes a token when focus leaves the whole field.
          if (event.defaultPrevented || locked || rootRef.current?.contains(event.relatedTarget)) return
          if (text.trim() && add([text])) setText("")
        }}
        className={cn("h-6 min-w-20 flex-1 bg-transparent px-1 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed", (size === "xs" || size === "sm") && "h-5", className)}
        {...props}
      />
      {name && !disabled ? tokens.map((token, index) => <input key={`${token}-${index}`} type="hidden" name={name} value={token} />) : null}
      <span role="status" data-slot="token-input-status" className="sr-only">
        {announcement}
      </span>
    </div>
  )
}

export { TokenInput }
