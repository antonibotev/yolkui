"use client"

import * as React from "react"
import type { VariantProps } from "class-variance-authority"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  type InputGroupInputProps,
  inputGroupVariants,
} from "@/components/ui/input-group"
import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// the line at 1.5px for the size drawn: 2.25 at 16px, 2.571 at 14, 3 at 12.

// Input is the short form of InputGroup for the common case: one field, with an
// optional icon, unit or button on either side. For anything more, compose
// InputGroup directly.

/** The surface's classes, for a field built by hand. Same as inputGroupVariants. */
const inputVariants = inputGroupVariants

export interface InputProps
  extends Omit<InputGroupInputProps, "className" | "size">,
    VariantProps<typeof inputGroupVariants> {
  /** Styles the surface, which owns the layout (width, margins). */
  className?: string
  /** An icon or text before the input, e.g. a search glyph. Not with type="file". */
  leading?: React.ReactNode
  /** An icon, unit or InputGroupButton after the input. Not with type="file", which has its remove button there. */
  trailing?: React.ReactNode
}

function Input({ className, size, shape, leading, trailing, ...props }: InputProps) {
  // A file field is always FileInput: our text, translatable, with a remove button.
  // The browser's own file control writes its text in the browser's language and
  // cannot be cleared.
  if (props.type === "file") {
    // A text value means nothing to a file input; FileInput's value is its files.
    const fileProps: Record<string, unknown> = { ...props }
    delete fileProps.value
    delete fileProps.defaultValue
    delete fileProps.onValueChange
    return <FileInput className={className} size={size} shape={shape} {...(fileProps as FileInputProps)} />
  }
  return (
    // One field is not a group of controls, so the surface drops InputGroup's role.
    <InputGroup data-slot="input" role={undefined} size={size} shape={shape} className={className}>
      {leading ? <InputGroupAddon align="inline-start">{leading}</InputGroupAddon> : null}
      <InputGroupInput data-slot="input-control" {...props} />
      {trailing ? <InputGroupAddon align="inline-end">{trailing}</InputGroupAddon> : null}
    </InputGroup>
  )
}

function EyeIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {open ? (
        <>
          <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
          <circle cx="12" cy="12" r="3" />
        </>
      ) : (
        <>
          <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
          <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
          <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
          <path d="m2 2 20 20" />
        </>
      )}
    </svg>
  )
}

export interface PasswordInputProps extends Omit<InputProps, "type" | "trailing"> {
  /** What the toggle announces. Defaults to "Show password"; aria-pressed carries the state. */
  toggleLabel?: string
}

/** A password field with a show/hide toggle: an icon-xs InputGroupButton with aria-pressed. */
function PasswordInput({ toggleLabel = "Show password", disabled, ref, ...props }: PasswordInputProps) {
  const [shown, setShown] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement | null>(null)

  // A shown password is hidden again when its form submits, so the browser never
  // stores it as plain text in its autocomplete history.
  React.useEffect(() => {
    const input = inputRef.current
    const form = input?.form
    if (!shown || !input || !form) return
    const hide = () => {
      input.type = "password"
      setShown(false)
    }
    form.addEventListener("submit", hide)
    return () => form.removeEventListener("submit", hide)
  }, [shown])

  return (
    <Input
      // Shown as text, a password must not be capitalised, corrected or spell-checked.
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      {...props}
      ref={(node: HTMLInputElement | null) => {
        inputRef.current = node
        if (typeof ref === "function") return ref(node)
        if (ref) ref.current = node
      }}
      disabled={disabled}
      type={shown ? "text" : "password"}
      trailing={
        <InputGroupButton
          aria-label={toggleLabel}
          aria-pressed={shown}
          disabled={disabled}
          // The field is natively disabled and out of the Tab order; its button
          // leaves with it, rather than stand alone as a stop with nothing to show.
          tabIndex={disabled ? -1 : undefined}
          onClick={() => setShown((value) => !value)}
        >
          <EyeIcon open={!shown} />
        </InputGroupButton>
      }
    />
  )
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m21 21-4.34-4.34" />
      <circle cx="11" cy="11" r="8" />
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

export interface SearchInputProps
  extends Omit<InputProps, "type" | "leading" | "trailing" | "value" | "defaultValue" | "onValueChange"> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** What the clear button announces. Defaults to "Clear search". */
  clearLabel?: string
}

/**
 * A search field with our own clear button in place of the browser's X: a ghost
 * icon-xs InputGroupButton that shows only while there is text. Escape clears too.
 */
function SearchInput({
  value,
  defaultValue = "",
  onValueChange,
  clearLabel = "Clear search",
  disabled,
  onKeyDown,
  ...props
}: SearchInputProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const current = value ?? uncontrolled
  const update = (next: string) => {
    if (value === undefined) setUncontrolled(next)
    onValueChange?.(next)
  }

  return (
    <Input
      {...props}
      type="search"
      disabled={disabled}
      value={current}
      onValueChange={(next) => update(next)}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        // While an IME is composing (Chinese, Japanese, Korean), Escape cancels the
        // composition, not the search.
        if (event.nativeEvent.isComposing || event.keyCode === 229) return
        if (event.key === "Escape" && current) {
          event.preventDefault()
          update("")
        }
      }}
      leading={<SearchIcon />}
      trailing={
        current && !disabled ? (
          <InputGroupButton
            aria-label={clearLabel}
            onClick={(event) => {
              update("")
              // Clearing hands focus back to the field, ready for the next query.
              event.currentTarget.closest("[data-slot=input]")?.querySelector("input")?.focus()
            }}
          >
            <ClearIcon />
          </InputGroupButton>
        ) : null
      }
    />
  )
}

export interface FileInputProps
  extends Omit<
    InputProps,
    "type" | "leading" | "trailing" | "value" | "defaultValue" | "onValueChange" | "placeholder"
  > {
  /**
   * The chosen files, to control the field. Set it to [] to clear it from outside:
   * a script that empties the input itself fires no event, so the field would keep
   * showing the old name.
   */
  value?: File[]
  /** Called with the files whenever they change: picked, dropped, removed or reset. */
  onValueChange?: (files: File[]) => void
  /** The button's text. Defaults to "Choose file", or "Choose files" with multiple. */
  buttonLabel?: string
  /** Shown while no file is chosen. Defaults to "No file chosen". */
  placeholder?: string
  /** Shown for several files. Defaults to "{count} files". */
  formatCount?: (count: number) => string
  /** What the remove button announces. Defaults to "Remove file", or "Remove files" with multiple. */
  clearLabel?: string
  /** Shown while a file is dragged over the field. Defaults to "Drop file here", or "Drop files here" with multiple. */
  dropLabel?: string
  /** Shown while a file that accept rules out is dragged over. Defaults to "File type not accepted". */
  rejectLabel?: string
}

// The segment at the field's start, like a soft Button beside a field in a
// ButtonGroup: no fill at rest, a soft-ring line after it. The surface keeps 1px
// of start padding, so the segment sits inside the ring; it is 2px short, so its
// fill never covers the ring above or below. Its padding is the field's minus 1px,
// and with the surface's 8px gap the name starts 12px after the line.
const fileButtonClasses = [
  "me-1 flex h-[calc(100%-2px)] shrink-0 items-center border-e border-soft-ring font-medium whitespace-nowrap",
  "ps-[calc(--spacing(3)-1px)] pe-3 rounded-s-[calc(var(--radius-lg)-1px)]",
  "in-data-[size=xs]:ps-[calc(--spacing(2.5)-1px)] in-data-[size=xs]:pe-2.5",
  "in-data-[size=lg]:ps-[calc(--spacing(3.5)-1px)] in-data-[size=lg]:pe-3.5",
  "in-data-[shape=pill]:rounded-s-full in-data-[shape=pill]:ps-[calc(--spacing(4)-1px)]",
  "text-soft-foreground/75 dark:text-soft-foreground/85",
]

// The segment answers to a hover or press over itself only, as the browser's own
// button does. It sits above the transparent input (z-1) so it gets the hover; a
// click on it reaches InputGroup, which opens the picker. The line darkens with
// the field's ring on hover, which does not while the focus outline shows or
// while invalid.
const fileButtonInteractiveClasses = [
  "relative z-1 cursor-pointer",
  "hover:bg-soft-hover hover:text-soft-foreground active:bg-soft-active active:text-soft-foreground",
  "group-[:not(:has(:focus-visible:not(button))):not(:has([aria-invalid=true])):hover]/file:border-soft-ring-hover",
]

// While a file is dragged over, the field shows the focus outline and the segment
// its hover fill, both instantly, like focus: "you can drop here". A ruled-out file
// turns the outline red. An outline, so forced colors keep it.
const fileDragClasses = [
  "data-drag:outline-2 data-drag:outline-solid data-drag:-outline-offset-1",
  "data-[drag=reject]:outline-destructive",
  "data-[drag=accept]:[&>[aria-hidden]:first-child]:bg-soft-hover data-[drag=accept]:[&>[aria-hidden]:first-child]:text-soft-foreground",
]

/** Whether a drag carries files, not text or a link. */
function dragsFiles(event: React.DragEvent) {
  return Array.from(event.dataTransfer.types).includes("Files")
}

/**
 * Whether every dragged file may be accepted. While dragging the browser shows only
 * MIME types, not names, so a type is ruled out only when accept lists MIME types
 * alone and none matches; an unknown type, or any extension in accept, lets it pass.
 */
function acceptsDrag(accept: string | undefined, event: React.DragEvent) {
  const rules = (accept ?? "").split(",").map((rule) => rule.trim().toLowerCase()).filter(Boolean)
  if (!rules.length || rules.some((rule) => rule.startsWith("."))) return true
  return Array.from(event.dataTransfer.items)
    .filter((item) => item.kind === "file")
    .every(({ type }) => {
      const mime = type.toLowerCase()
      return !mime || rules.some((rule) => rule === mime || (rule.endsWith("/*") && mime.startsWith(rule.slice(0, -1))))
    })
}

/** Whether the input already holds exactly these files, in this order. */
function sameFiles(list: FileList | null, files: File[]) {
  const current = Array.from(list ?? [])
  return current.length === files.length && current.every((file, i) => file === files[i])
}

/** The first file only, as a FileList, for a field that takes one. */
function sliceFiles(files: FileList) {
  const transfer = new DataTransfer()
  transfer.items.add(files[0])
  return transfer.files
}

/**
 * Splits a name so a long one is cut in the middle, as the browser does:
 * "quarterly-report-final-v3.pdf" shows as "quarterly-rep…l-v3.pdf". The head
 * truncates; the last few characters and the extension always show.
 */
function splitName(name: string) {
  const dot = name.lastIndexOf(".")
  const [base, extension] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""]
  const keep = Math.min(4, Math.max(0, base.length - 4))
  return [base.slice(0, base.length - keep), base.slice(base.length - keep) + extension]
}

/**
 * A file field in our type and language. The native input stays, transparent over
 * the whole field, so a click anywhere, a dropped file, Tab, required and form
 * submission all work as the browser does them. What shows is ours: the browser
 * writes "Choose file" and "No file chosen" in its own language, which a page
 * cannot translate. A remove button shows while files are chosen, since the
 * browser offers no way to clear them.
 */
function FileInput({
  className,
  size,
  shape,
  buttonLabel,
  placeholder = "No file chosen",
  formatCount = (count) => `${count} files`,
  clearLabel,
  dropLabel,
  rejectLabel = "File type not accepted",
  value,
  onValueChange,
  accept,
  multiple,
  disabled,
  onChange,
  ref,
  ...props
}: FileInputProps) {
  const [uncontrolled, setUncontrolled] = React.useState<File[]>([])
  // Bumped on every change while controlled, so the effect below runs even when the
  // owner keeps the same value, and puts the owner's files back in the input.
  const [revision, setRevision] = React.useState(0)
  const files = value ?? uncontrolled
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const update = (next: File[]) => {
    if (value === undefined) setUncontrolled(next)
    else setRevision((count) => count + 1)
    onValueChange?.(next)
  }
  // An effect event: the reset listener below reads the latest props without
  // re-subscribing on every render.
  const sync = React.useEffectEvent(() => update(Array.from(inputRef.current?.files ?? [])))

  // Controlled, the input holds the same files, so the form submits what shows. A
  // change the owner does not take is undone, as React does for a controlled text
  // input. Setting files fires no change event, so this never loops.
  React.useEffect(() => {
    const input = inputRef.current
    if (value === undefined || !input || typeof DataTransfer === "undefined") return
    if (sameFiles(input.files, value)) return
    const transfer = new DataTransfer()
    value.forEach((file) => transfer.items.add(file))
    input.files = transfer.files
  }, [value, revision])

  // A form reset empties the input without a change event, so what shows follows it.
  // The reset lands after the event, hence the read on the next task.
  React.useEffect(() => {
    const form = inputRef.current?.form
    if (!files.length || !form) return
    const onReset = () => setTimeout(() => sync())
    form.addEventListener("reset", onReset)
    return () => form.removeEventListener("reset", onReset)
  }, [files.length])

  const [head, tail] = files.length === 1 ? splitName(files[0].name) : ["", ""]

  // A file dragged over the field: "accept" lights it as focus does, "reject" in
  // red when accept rules the file out. Entering a child fires enter before the
  // parent's leave, so a counter tells when the drag has really left.
  const [drag, setDrag] = React.useState<"accept" | "reject" | null>(null)
  const depth = React.useRef(0)

  return (
    <InputGroup
      data-slot="input"
      role={undefined}
      size={size}
      shape={shape}
      data-drag={drag ?? undefined}
      className={cn("group/file", fileDragClasses, className)}
      onDragEnter={(event) => {
        if (disabled || !dragsFiles(event)) return
        depth.current += 1
        setDrag(acceptsDrag(accept, event) ? "accept" : "reject")
      }}
      onDragOver={(event) => {
        if (disabled || !dragsFiles(event)) return
        // A ruled-out file is refused: no drop happens. Over the input the browser
        // takes the drop itself; over the segment or the remove button, we do.
        if (!acceptsDrag(accept, event)) {
          event.preventDefault()
          event.dataTransfer.dropEffect = "none"
        } else if (event.target !== inputRef.current) {
          event.preventDefault()
          event.dataTransfer.dropEffect = "copy"
        }
      }}
      onDragLeave={(event) => {
        if (disabled || !dragsFiles(event)) return
        depth.current = Math.max(0, depth.current - 1)
        if (!depth.current) setDrag(null)
      }}
      onDrop={(event) => {
        depth.current = 0
        setDrag(null)
        const input = inputRef.current
        if (disabled || !input || !event.dataTransfer.files.length || event.target === input) return
        // Dropped on the segment or the remove button, which sit above the input:
        // hand the files to it.
        event.preventDefault()
        if (!acceptsDrag(accept, event)) return
        input.files = multiple ? event.dataTransfer.files : sliceFiles(event.dataTransfer.files)
        input.dispatchEvent(new Event("input", { bubbles: true }))
        input.dispatchEvent(new Event("change", { bubbles: true }))
      }}
    >
      {/* The input carries the name and state; these only draw them. */}
      <span aria-hidden="true" className={cn(fileButtonClasses, !disabled && fileButtonInteractiveClasses)}>
        {buttonLabel ?? (multiple ? "Choose files" : "Choose file")}
      </span>
      <span aria-hidden="true" className="flex min-w-0 flex-1 whitespace-nowrap">
        {drag === "accept" ? (
          <span className="truncate text-foreground">{dropLabel ?? (multiple ? "Drop files here" : "Drop file here")}</span>
        ) : drag === "reject" ? (
          <span className="truncate text-destructive">{rejectLabel}</span>
        ) : files.length === 0 ? (
          <span className="truncate text-muted-foreground">{placeholder}</span>
        ) : files.length === 1 ? (
          // A file name runs in its own direction: a Latin name in a right-to-left
          // field still reads left to right, and its cut stays in the middle. The
          // wrapper is only as wide as the name, so it sits at the field's start.
          <span dir="auto" className="flex min-w-0">
            <span className="truncate">{head}</span>
            <span className="shrink-0">{tail}</span>
          </span>
        ) : (
          <span className="truncate">{formatCount(files.length)}</span>
        )}
      </span>
      <InputGroupInput
        data-slot="input-control"
        {...props}
        ref={(node: HTMLInputElement | null) => {
          inputRef.current = node
          if (typeof ref === "function") return ref(node)
          if (ref) ref.current = node
        }}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        // Over the whole field and see-through: every click lands on the input. The
        // [type=file] width replaces the plain file control's w-0 (twMerge only swaps
        // classes under the same variant).
        className="absolute inset-0 h-full w-full opacity-0 [&[type=file]]:w-full"
        onChange={(event) => {
          onChange?.(event)
          update(Array.from(event.currentTarget.files ?? []))
        }}
      />
      {files.length && !disabled ? (
        // Above the input, so its click reaches the button.
        <InputGroupAddon align="inline-end" className="relative z-1">
          <InputGroupButton
            aria-label={clearLabel ?? (multiple ? "Remove files" : "Remove file")}
            onClick={() => {
              const input = inputRef.current
              if (!input) return
              input.value = ""
              // React and form libraries listen for change; the browser fires none
              // when a script empties the input.
              input.dispatchEvent(new Event("input", { bubbles: true }))
              input.dispatchEvent(new Event("change", { bubbles: true }))
              // The button is about to go, so focus goes back to the field.
              input.focus()
            }}
          >
            <ClearIcon />
          </InputGroupButton>
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  )
}

export { FileInput, Input, PasswordInput, SearchInput, inputVariants }
