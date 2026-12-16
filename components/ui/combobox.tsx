"use client"

import * as React from "react"
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox"
import { useDirection } from "@base-ui/react/direction-provider"
import { mergeProps } from "@base-ui/react/merge-props"

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, type InputGroupProps } from "@/components/ui/input-group"
import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// the line at 1.5px for the size drawn: 2.25 at 16px, 2.571 at 14, 3 at 12.

/**
 * cn() for a Base UI part, whose className may be a function of the part's state:
 * cn() would drop a function silently. Kept in this file, not lib/utils, so the
 * component installs into a project whose utils predate it.
 */
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

type RenderProp<State> =
  | React.ReactElement
  | ((props: React.HTMLAttributes<HTMLElement> & { ref?: React.Ref<HTMLElement> }, state: State) => React.ReactElement)
  | undefined

/**
 * A render function that adds our props on top of Base UI's, then hands them to the
 * element or function the consumer passed as `render` (or to `fallback`), merged the way
 * Base UI merges them (mergeProps: handlers chained, classes joined, the element's own
 * props winning), refs joined. Passing `render` never drops what we add, as Base UI's
 * own attributes are never dropped. Kept in this file, as mergeClassName.
 */
function composeRender<State>(
  render: RenderProp<State>,
  fallback: React.ReactElement,
  addProps: (props: Record<string, unknown>, state: State) => Record<string, unknown>,
) {
  return (props: React.HTMLAttributes<HTMLElement> & { ref?: React.Ref<HTMLElement> }, state: State) => {
    const next = addProps(props as Record<string, unknown>, state) as typeof props
    if (typeof render === "function") return render(next, state)
    const element = (render ?? fallback) as React.ReactElement<Record<string, unknown> & { ref?: React.Ref<HTMLElement> }>
    const ownRef = element.props.ref
    const ref = ownRef && next.ref ? joinRefs(next.ref, ownRef) : (ownRef ?? next.ref)
    return React.cloneElement(element, { ...mergeProps(next as never, element.props as never), ref })
  }
}

function joinRefs<T>(...refs: React.Ref<T>[]) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    }
  }
}

// The accessible name a control would get: aria-label, the text aria-labelledby points
// at, or a <label for>. Enough for a development warning, not a full name computation.
function nameOf(element: HTMLElement) {
  const label = element.getAttribute("aria-label")?.trim()
  if (label) return label
  const ids = element.getAttribute("aria-labelledby")?.split(/\s+/).filter(Boolean) ?? []
  // The + button's placeholder joins its name only while there are no chips, so it never
  // counts as the name; the button's own id counts through its aria-label, read above.
  const text = ids
    .map((id) => document.getElementById(id))
    .filter((node) => node && node !== element && node.dataset.slot !== "combobox-chips-placeholder")
    .map((node) => node?.textContent?.trim() ?? "")
    .join(" ")
    .trim()
  if (text) return text
  return element.id ? (document.querySelector(`label[for="${CSS.escape(element.id)}"]`)?.textContent?.trim() ?? "") : ""
}

/**
 * Warns in development when nothing names the element, one frame after mount, once
 * Base UI has wired a FieldLabel. The selector finds it under the ref's element.
 */
function useNameWarning(ref: React.RefObject<HTMLElement | null>, selector: string | null, message: string) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const frame = requestAnimationFrame(() => {
      const root = ref.current
      const element = root && selector ? root.querySelector<HTMLElement>(selector) : root
      if (element && !nameOf(element)) console.warn(`YolkUI Combobox: ${message}`, element)
    })
    return () => cancelAnimationFrame(frame)
  }, [ref, selector, message])
}

// A field you type into to filter a list. The field is Input's soft surface, the
// list is Select's popup, check at the end.
//
//   <Combobox items={frameworks}>
//     <ComboboxInput placeholder="Select a framework" aria-label="Framework" />
//     <ComboboxContent>
//       <ComboboxEmpty>No framework found.</ComboboxEmpty>
//       <ComboboxList>
//         {(item) => <ComboboxItem key={item.value} value={item}>{item.label}</ComboboxItem>}
//       </ComboboxList>
//     </ComboboxContent>
//   </Combobox>
//
// Several values (multiple) are chips in a soft field, a dashed + button after them
// opens the list, and the search field sits at the list's top:
//
//   <Combobox items={frameworks} multiple>
//     <ComboboxChips aria-label="Frameworks">
//       <ComboboxValue>
//         {(values) => values.map((item) => <ComboboxChip key={item.value}>{item.label}</ComboboxChip>)}
//       </ComboboxValue>
//       <ComboboxChipsTrigger aria-label="Add framework" />
//     </ComboboxChips>
//     <ComboboxContent>
//       <ComboboxSearch placeholder="Search" aria-label="Search frameworks" />
//       …
//     </ComboboxContent>
//   </Combobox>

type ComboboxSize = "xs" | "sm" | "default" | "lg"

// The list is portaled away from the field, so two things reach it through the root:
// the field's size (an item is 4px shorter than the field, its text where the
// field's is) and, with chips, the chips field as the anchor, so the list opens
// under the whole field rather than under the + button.
interface ComboboxContextValue {
  size: ComboboxSize
  setSize: (size: ComboboxSize) => void
  anchor: HTMLElement | null
  setAnchor: (anchor: HTMLElement | null) => void
}
const ComboboxContext = React.createContext<ComboboxContextValue | null>(null)

function Combobox<Value, Multiple extends boolean | undefined = false>(props: ComboboxPrimitive.Root.Props<Value, Multiple>) {
  const [size, setSize] = React.useState<ComboboxSize>("default")
  const [anchor, setAnchor] = React.useState<HTMLElement | null>(null)
  const context = React.useMemo(() => ({ size, setSize, anchor, setAnchor }), [size, anchor])
  const { readOnly, onOpenChange } = props
  return (
    <ComboboxContext.Provider value={context}>
      <ComboboxPrimitive.Root
        {...props}
        // Read-only never opens the list. Base UI's readOnly only stops a pick, so a click
        // on the + opened an empty popup and lit the button;
        // a read-only field shows its value and nothing else, as a native readonly input.
        onOpenChange={(open, eventDetails) => {
          if (open && readOnly) {
            eventDetails.cancel()
            return
          }
          onOpenChange?.(open, eventDetails)
        }}
      />
    </ComboboxContext.Provider>
  )
}

// The field's glyphs are Select's size, 16 (14 in an xs field), not the 14 an icon-xs
// button would force, so the chevron matches Select's and sits 12px from the edge.
const fieldGlyph = "size-4 in-data-[size=xs]:size-3.5 in-data-[size=xs]:[stroke-width:2.571]"

function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  )
}

function CheckIcon() {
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
      <path d="M20 6 9 17l-5-5" />
    </svg>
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

// The chip's × is 12px on a 12 viewBox; the + button's glyph is 14 on a 14 viewBox (the xs
// icon size). Each draws on its own
// viewBox, so neither stroke is scaled.
function SmallXIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-3 shrink-0"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  )
}

function SmallPlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.571}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-3.5 shrink-0"
    >
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  )
}

function ComboboxValue(props: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />
}

/** Opens the list. Unstyled, a chevron after its children (shadcn's). */
function ComboboxTrigger({ className, children, ...props }: ComboboxPrimitive.Trigger.Props) {
  return (
    <ComboboxPrimitive.Trigger data-slot="combobox-trigger" className={className} {...props}>
      {children}
      <ChevronDownIcon />
    </ComboboxPrimitive.Trigger>
  )
}

/** Empties the field. Shown only while there is a value (Base UI unmounts it). */
function ComboboxClear({ className, ...props }: ComboboxPrimitive.Clear.Props) {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      aria-label="Clear"
      render={<InputGroupButton />}
      // Never on a disabled field, however it was disabled (Field, Combobox or the input):
      // Base UI marks the button data-disabled in every case.
      className={cn("data-disabled:hidden in-data-readonly:hidden", className)}
      {...props}
    >
      <XIcon className={fieldGlyph} />
    </ComboboxPrimitive.Clear>
  )
}

export interface ComboboxInputProps extends Omit<ComboboxPrimitive.Input.Props, "size" | "className"> {
  className?: string
  /** The chevron at the end, which opens the list without typing. */
  showTrigger?: boolean
  /** The × that empties the field, before the chevron, while there is a value. */
  showClear?: boolean
  size?: InputGroupProps["size"]
  shape?: InputGroupProps["shape"]
}

// The chevron's glyph sits where Select's does: the trigger's end padding from the
// edge (10 · 12 · 12 · 14, pill 14 · 18 at default · lg). The 20px button has a 4px
// margin and centres a 16px glyph (14 at xs), so the field's end padding is that
// distance minus 6 (7 at xs). Read-only hides both buttons, so the field keeps its own padding.
// Written out whole, so Tailwind finds every class.
const endPadding = {
  default: {
    xs: "not-data-readonly:has-[[data-slot=combobox-trigger],[data-slot=combobox-clear]]:pe-0.75",
    sm: "not-data-readonly:has-[[data-slot=combobox-trigger],[data-slot=combobox-clear]]:pe-1.5",
    default: "not-data-readonly:has-[[data-slot=combobox-trigger],[data-slot=combobox-clear]]:pe-1.5",
    lg: "not-data-readonly:has-[[data-slot=combobox-trigger],[data-slot=combobox-clear]]:pe-2",
  },
  pill: {
    xs: "not-data-readonly:has-[[data-slot=combobox-trigger],[data-slot=combobox-clear]]:pe-0.75",
    sm: "not-data-readonly:has-[[data-slot=combobox-trigger],[data-slot=combobox-clear]]:pe-1.5",
    default: "not-data-readonly:has-[[data-slot=combobox-trigger],[data-slot=combobox-clear]]:pe-2",
    lg: "not-data-readonly:has-[[data-slot=combobox-trigger],[data-slot=combobox-clear]]:pe-3",
  },
} as const

// The field: InputGroup's surface, sizes and shapes, with the × and the chevron
// side by side at its end (Base UI's own demo). The × appears
// only while there is a value, so an empty field shows the chevron alone. The group
// is Base UI's Combobox.InputGroup, so the list anchors to the whole field: it starts
// and ends where the field does.
function ComboboxInput({
  className,
  children,
  disabled,
  showTrigger = true,
  showClear = true,
  size,
  shape,
  ...props
}: ComboboxInputProps) {
  const context = React.useContext(ComboboxContext)
  const resolvedSize = size ?? "default"
  const setSize = context?.setSize
  React.useLayoutEffect(() => setSize?.(resolvedSize), [setSize, resolvedSize])
  const pad = endPadding[shape ?? "default"][resolvedSize]
  const groupRef = React.useRef<HTMLDivElement>(null)
  useNameWarning(groupRef, "input", "the field has no name. Put it in a Field with a FieldLabel, or pass aria-label.")
  return (
    <ComboboxPrimitive.InputGroup
      ref={groupRef}
      render={<InputGroup size={size} shape={shape} className={cn(showTrigger || showClear ? pad : undefined, className)} />}
    >
      {/* disabled only when set: an undefined value erased the one Base UI passes from
          <Combobox disabled>, so the input stayed enabled and reachable by Tab. */}
      <ComboboxPrimitive.Input render={<InputGroupInput {...(disabled !== undefined && { disabled })} />} {...props} />
      {/* The two 20px buttons 4 apart: the ×'s end margin is dropped,
          the chevron's start margin keeps the 4. Their 24px hit areas just meet. */}
      {(showTrigger || showClear) && (
        <InputGroupAddon align="inline-end" className="gap-0">
          {showClear && !disabled && <ComboboxClear className={showTrigger ? "me-0" : undefined} />}
          {showTrigger && (
            <InputGroupButton
              aria-label="Open"
              render={<ComboboxPrimitive.Trigger data-slot="combobox-trigger" />}
              // Out of the Tab order, as Base UI's trigger beside a field: the input opens the
              // list from the keyboard. Button's own tabIndex would otherwise win over Base UI's.
              tabIndex={-1}
              // Read-only shows the value alone, as a native readonly input: no × (above) and
              // no chevron, since neither can do anything.
              className="data-readonly:hidden"
              {...(disabled !== undefined && { disabled })}
            >
              <ChevronDownIcon className={fieldGlyph} />
            </InputGroupButton>
          )}
        </InputGroupAddon>
      )}
      {children}
    </ComboboxPrimitive.InputGroup>
  )
}

function ComboboxContent({
  className,
  children,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  collisionPadding = 8,
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<ComboboxPrimitive.Positioner.Props, "side" | "align" | "sideOffset" | "alignOffset" | "anchor" | "collisionPadding">) {
  // Portaled into <body>: Floating UI reads start and end from the positioner's own
  // direction, so inside an RTL box on an LTR page align="start" took the trigger's
  // left edge. DirectionProvider's direction goes on it, only
  // for RTL, as Navigation Menu's and Popover's.
  const rtl = useDirection() === "rtl" ? { dir: "rtl" as const } : {}
  const context = React.useContext(ComboboxContext)
  const size = context?.size ?? "default"
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        {...rtl}
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor ?? context?.anchor ?? undefined}
        collisionPadding={collisionPadding}
        className="isolate z-50 outline-none"
      >
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          data-size={size}
          className={mergeClassName(
            cn(
              // Select's popup: --popover, a hairline, a shadow, the field's 8 outside and
              // its rows 4 inside. As wide as the field, never wider or taller than the room.
              "relative flex max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-40 flex-col rounded-lg bg-popover p-1 text-popover-foreground",
              "shadow-(--popover-shadow) ring-1 ring-hairline",
              "dark:[--accent:var(--muted)]",
              "font-sans text-body md:text-body-sm",
              "origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out",
              "data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
              "motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:scale-100",
              "outline-none forced-colors:border forced-colors:border-[CanvasText]",
            ),
            className,
          )}
          {...props}
        >
          {children}
          <ListName />
        </ComboboxPrimitive.Popup>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  )
}

// The list takes the name of the field that controls it, so a screen reader says what
// it is choosing ("Framework, list box"), as the WAI-ARIA combobox examples do. Base UI
// names the field, from a FieldLabel or an aria-label, but leaves the list unnamed.
// Read once the list is open; the field points at the list a render after it mounts,
// so look again for a few frames.
function ListName() {
  const ref = React.useRef<HTMLSpanElement>(null)
  React.useEffect(() => {
    let frame = 0
    let tries = 0
    const name = () => {
      const list = ref.current?.closest("[data-slot=combobox-content]")?.querySelector("[role=listbox]")
      const field = list?.id ? document.querySelector(`[aria-controls~="${CSS.escape(list.id)}"]`) : null
      if (!list || !field) {
        if (++tries < 10) frame = requestAnimationFrame(name)
        return
      }
      if (list.hasAttribute("aria-labelledby") || list.hasAttribute("aria-label")) return
      const label = field.getAttribute("aria-label")
      const labelledBy = field.getAttribute("aria-labelledby")
      if (label) list.setAttribute("aria-label", label)
      else if (labelledBy) list.setAttribute("aria-labelledby", labelledBy)
    }
    frame = requestAnimationFrame(name)
    return () => cancelAnimationFrame(frame)
  }, [])
  return <span ref={ref} hidden />
}

// In a Field Base UI labels every combobox input by the FieldLabel, which outranks an
// aria-label: the search field would be heard as "Frameworks", the same name as the +
// button and the dialog. Its own aria-label wins here.
function searchProps(props: Record<string, unknown>, label: unknown) {
  return label ? { ...props, "aria-labelledby": undefined, "aria-label": label } : props
}

/**
 * The search field at the top of the list, when the list opens from a button (the
 * chips' + button, or a ComboboxTrigger rendered as a Button). A search icon, the
 * input, and a line under it to the popup's edges. Needs an aria-label.
 */
function ComboboxSearch({ className, render, ...props }: Omit<ComboboxPrimitive.Input.Props, "className"> & { className?: string }) {
  const label = props["aria-label"]
  return (
    <div
      data-slot="combobox-search"
      className="-mx-1 -mt-1 mb-1 flex h-9 shrink-0 items-center gap-2 border-b border-border px-3 text-muted-foreground [&>svg]:size-4 [&>svg]:[stroke-width:2.25] [&>svg]:shrink-0"
    >
      <SearchIcon />
      <ComboboxPrimitive.Input
        className={cn(
          "h-full min-w-0 flex-1 bg-transparent text-popover-foreground outline-none placeholder:text-muted-foreground",
          "[&::-webkit-search-cancel-button]:appearance-none",
          className,
        )}
        render={composeRender(render as RenderProp<ComboboxPrimitive.Input.State>, <input />, (next) => searchProps(next, label))}
        {...props}
      />
    </div>
  )
}

function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={mergeClassName("min-h-0 overflow-y-auto overscroll-contain scroll-py-1 data-empty:hidden", className)}
      {...props}
    />
  )
}

// Select's item heights and start padding by the field's size.
const itemSize = cn(
  "h-8 gap-2 ps-2 pe-2 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] md:[&_svg:not([class*='size-'])]:size-3.5 md:[&_svg:not([class*='size-'])]:[stroke-width:2.571]",
  "in-data-[size=xs]:h-6 in-data-[size=xs]:gap-1.5 in-data-[size=xs]:ps-1.5 in-data-[size=xs]:pe-1.5 in-data-[size=xs]:md:text-caption in-data-[size=xs]:[&_svg:not([class*='size-'])]:size-3.5 in-data-[size=xs]:[&_svg:not([class*='size-'])]:[stroke-width:2.571]",
  "in-data-[size=sm]:h-7",
  "in-data-[size=lg]:h-9 in-data-[size=lg]:ps-2.5 in-data-[size=lg]:pe-2.5",
)

function ComboboxItem({ className, children, ...props }: ComboboxPrimitive.Item.Props) {
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      className={mergeClassName(
        cn(
          "relative flex w-full cursor-default items-center rounded-sm outline-none select-none",
          itemSize,
          "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
          // The chosen item keeps its weight: the check marks it.
          "data-disabled:cursor-not-allowed data-disabled:opacity-60",
          "[&_svg]:pointer-events-none [&_svg]:shrink-0",
          "forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText] forced-colors:data-highlighted:forced-color-adjust-none",
          "forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:opacity-100",
        ),
        className,
      )}
      {...props}
    >
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <ComboboxPrimitive.ItemIndicator data-slot="combobox-item-indicator" className="flex">
        <CheckIcon />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  )
}

function ComboboxGroup({ className, ...props }: ComboboxPrimitive.Group.Props) {
  return <ComboboxPrimitive.Group data-slot="combobox-group" className={mergeClassName("flex flex-col", className)} {...props} />
}

function ComboboxLabel({ className, ...props }: ComboboxPrimitive.GroupLabel.Props) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={mergeClassName(
        cn(
          "flex h-7 items-center ps-2 pe-2 text-caption font-medium text-muted-foreground",
          "in-data-[size=xs]:h-6 in-data-[size=xs]:ps-1.5 in-data-[size=lg]:ps-2.5",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ComboboxCollection(props: ComboboxPrimitive.Collection.Props) {
  return <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />
}

/** Shown when nothing matches what was typed. Base UI announces it. */
function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={mergeClassName("px-2 py-1.5 text-muted-foreground empty:hidden", className)}
      {...props}
    />
  )
}

function ComboboxSeparator({ className, ...props }: ComboboxPrimitive.Separator.Props) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={mergeClassName("pointer-events-none -mx-1 my-1 h-px bg-border forced-colors:bg-[CanvasText]", className)}
      {...props}
    />
  )
}

// How many chips the field holds, so the + button can tell a screen reader they are
// there and how to reach them.
const ChipsCountContext = React.createContext<{
  count: number
  add: () => () => void
} | null>(null)

// The chips field: Input's soft surface, 24px chips with 6 around them, so one row keeps the
// field's 36px. They sit 5 apart (rows too): the field's ring is inset, so the 6 around them
// reads as 5 from the line, and 5 between them matches it. More
// wrap onto new rows and the field grows. It is Base UI's
// role="toolbar", named by an aria-label or a FieldLabel.
function ComboboxChips({ className, ref, ...props }: ComboboxPrimitive.Chips.Props & { ref?: React.Ref<HTMLDivElement> }) {
  const context = React.useContext(ComboboxContext)
  const setAnchor = context?.setAnchor
  const ownRef = React.useRef<HTMLDivElement | null>(null)
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      ownRef.current = node
      setAnchor?.(node)
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [setAnchor, ref],
  )
  // A toolbar needs a name (Base UI's docs: "Selected languages").
  useNameWarning(ownRef, null, 'the chips have no name. Pass aria-label to ComboboxChips ("Selected frameworks").')
  useNameWarning(
    ownRef,
    "[data-slot=combobox-chips-trigger]",
    'the + button has no name. Put the combobox in a Field with a FieldLabel, or pass aria-label to ComboboxChipsTrigger ("Add framework"); a placeholder is not a name.',
  )
  const [count, setCount] = React.useState(0)
  const add = React.useCallback(() => {
    setCount((value) => value + 1)
    return () => setCount((value) => value - 1)
  }, [])
  const countContext = React.useMemo(() => ({ count, add }), [count, add])
  return (
    <ChipsCountContext.Provider value={countContext}>
      <ComboboxPrimitive.Chips
        ref={setRef}
        data-slot="combobox-chips"
        className={mergeClassName(
          cn(
            "relative flex min-h-9 w-full min-w-0 flex-wrap items-center gap-1.25 rounded-lg bg-soft p-1.5 text-foreground shadow-soft",
            "font-sans text-body md:text-body-sm",
            // A text field among the chips (ComboboxChipsInput) shows the field's outline, as Input.
            "outline-none outline-ring has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-solid has-[input:focus-visible]:-outline-offset-1",
            "has-[[aria-invalid=true]]:shadow-soft-invalid has-[[aria-invalid=true]]:outline-destructive",
            // Disabled (the + button or the text field disabled with the combobox) fades the
            // whole field once; the chips and the + inside never fade again, so fades never stack.
            "has-[[data-slot=combobox-chips-trigger][data-disabled],input:disabled]:cursor-not-allowed has-[[data-slot=combobox-chips-trigger][data-disabled],input:disabled]:opacity-60",
            // Read-only reads as Input's: --muted with the flat ring, no lift (InputGroup's rule).
            "has-[[data-slot=combobox-chips-trigger][data-readonly]]:bg-muted has-[[data-slot=combobox-chips-trigger][data-readonly]]:shadow-[inset_0_0_0_1px_var(--soft-ring)]",
            // The read-only + is not drawn, so its focus is the field's outline, as Input's.
            "has-[[data-slot=combobox-chips-trigger][data-readonly]:focus-visible]:outline-2 has-[[data-slot=combobox-chips-trigger][data-readonly]:focus-visible]:outline-solid has-[[data-slot=combobox-chips-trigger][data-readonly]:focus-visible]:-outline-offset-1",
            "forced-colors:border forced-colors:border-[CanvasText]",
            "forced-colors:has-[[data-slot=combobox-chips-trigger][data-disabled],input:disabled]:opacity-100 forced-colors:has-[[data-slot=combobox-chips-trigger][data-disabled],input:disabled]:border-[GrayText] forced-colors:has-[[data-slot=combobox-chips-trigger][data-disabled],input:disabled]:**:text-[GrayText]",
          ),
          className,
        )}
        {...props}
      />
    </ChipsCountContext.Provider>
  )
}

// Our arrow-key bridge between the chips and the + button. Base UI moves between chips
// from a text field in the same row; here the field is in the list, so ← on the +
// button goes to the last chip, and → past the last chip comes back to the button.
function chipNavigationKeys(direction: "ltr" | "rtl") {
  return direction === "rtl" ? (["ArrowRight", "ArrowLeft"] as const) : (["ArrowLeft", "ArrowRight"] as const)
}

export interface ComboboxChipProps extends ComboboxPrimitive.Chip.Props {
  /** The × that removes this value. */
  showRemove?: boolean
  /** The ×'s accessible name, before the chip's text ("Remove Next.js"). English by default. */
  removeLabel?: string
}

// Base UI ships no strings; these are English defaults, props to translate.
const defaultChipDescription = "Press Backspace or Delete to remove"

// A chosen value: the neutral subtle Badge's colours (--secondary, a 7% ring), rounded-sm
// (4), 24 high with 6 around it in the field, 12px text, a square 24px × after the 1px divider
// (25 wide with it, so the 12px glyph sits 6 from every side, never on a half pixel), and the × behind a full-height line in the ring's colour.
function ComboboxChip({
  className,
  children,
  showRemove = true,
  removeLabel = "Remove",
  onKeyDown,
  render,
  ...props
}: ComboboxChipProps) {
  const direction = useDirection()
  const text = typeof children === "string" || typeof children === "number" ? String(children) : undefined
  const addChip = React.useContext(ChipsCountContext)?.add
  React.useLayoutEffect(() => addChip?.(), [addChip])
  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      aria-description={showRemove ? defaultChipDescription : undefined}
      // The hint to remove it is dropped where it cannot be removed (read-only, disabled).
      // Base UI marks a read-only chip aria-readonly, which a chip (no role) may not carry
      // (axe: aria-allowed-attr), so it becomes data-readonly; the + already says read-only.
      render={composeRender(render, <div />, (chipProps) => {
        const readOnly = chipProps["aria-readonly"] === "true" || chipProps["aria-readonly"] === true
        const disabled = chipProps["aria-disabled"] === "true" || chipProps["aria-disabled"] === true
        if (!readOnly && !disabled) return chipProps
        return {
          ...chipProps,
          "aria-readonly": undefined,
          "data-readonly": readOnly ? "" : undefined,
          "aria-description": undefined,
        }
      })}
      className={mergeClassName(
        cn(
          "relative flex h-6 max-w-full min-w-0 items-stretch overflow-hidden rounded-sm bg-secondary text-caption font-medium text-secondary-foreground",
          // The ring is drawn over the chip's content, not under it: an inset shadow sits
          // below children, so the ×'s hover fill covered it and the edge around the ×
          // turned lighter. On ::after it stays on top, the
          // same 7% line as the divider over whatever fill is beneath.
          "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:inset-ring after:inset-ring-secondary-foreground/7 dark:after:inset-ring-secondary-foreground/10",
          "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring",
          "forced-colors:border forced-colors:border-[CanvasText]",
        ),
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        const chips = event.currentTarget.parentElement?.querySelectorAll<HTMLElement>("[data-slot=combobox-chip]")
        const add = event.currentTarget.parentElement?.querySelector<HTMLElement>("[data-slot=combobox-chips-trigger]")
        // Home and End reach the row's ends, the first chip and the +, as in a toolbar.
        const target =
          event.key === "Home"
            ? chips?.[0]
            : event.key === "End" ||
                (event.key === chipNavigationKeys(direction)[1] && chips?.[chips.length - 1] === event.currentTarget)
              ? add
              : undefined
        if (!target || target === event.currentTarget) return
        event.preventDefault()
        event.preventBaseUIHandler()
        target.focus()
      }}
      {...props}
    >
      <span className="flex min-w-0 items-center truncate px-2">{children}</span>
      {showRemove && (
        <ComboboxPrimitive.ChipRemove
          data-slot="combobox-chip-remove"
          // Read-only: a value that cannot be removed shows no ×.
          aria-label={text ? `${removeLabel} ${text}` : removeLabel}
          className={cn(
            "flex w-[calc(--spacing(6)+1px)] shrink-0 cursor-pointer items-center justify-center border-s border-secondary-foreground/7 text-muted-foreground dark:border-secondary-foreground/10",
            // Never lit while disabled (Base UI keeps it focusable-disabled: aria-disabled).
            "not-aria-disabled:hover:bg-secondary-hover not-aria-disabled:hover:text-foreground not-aria-disabled:active:bg-secondary-active",
            "aria-disabled:cursor-not-allowed forced-colors:border-[CanvasText]",
            "[[data-readonly]>&]:hidden",
          )}
        >
          <SmallXIcon />
        </ComboboxPrimitive.ChipRemove>
      )}
    </ComboboxPrimitive.Chip>
  )
}

// The dashed + after the chips: opens the list, whose ComboboxSearch takes the typing.
// 24px like a chip, rounded-sm (4) like a chip, its dash a step lighter than --input-action, its + a 14px
// glyph. Needs an aria-label ("Add framework"). With no chips, `placeholder` sits inside it beside
// the +, which stays where it is; the first chip turns it back into the square.
export interface ComboboxChipsTriggerProps extends Omit<ComboboxPrimitive.Trigger.Props, "className"> {
  className?: string
  /** A hint inside the button while nothing is chosen ("Select"); its text starts the name meanwhile ("Select Frameworks"). */
  placeholder?: React.ReactNode
  /**
   * What a screen reader hears after the button's name while there are chips: how many
   * and how to reach them. English by default; return a translation.
   */
  formatChipsDescription?: (count: number, direction: "ltr" | "rtl") => string
}

const defaultChipsDescription = (count: number, direction: "ltr" | "rtl") =>
  `${count} selected. Press ${direction === "rtl" ? "Right" : "Left"} Arrow to reach them.`

function ComboboxChipsTrigger({
  className,
  onKeyDown,
  formatChipsDescription = defaultChipsDescription,
  placeholder,
  render,
  ...props
}: ComboboxChipsTriggerProps) {
  const direction = useDirection()
  const count = React.useContext(ChipsCountContext)?.count ?? 0
  const descriptionId = React.useId()
  const placeholderId = React.useId()
  const ownId = React.useId()
  const description = count > 0 ? formatChipsDescription(count, direction) : null
  const hasPlaceholder = placeholder != null && placeholder !== ""
  // While the hint shows, its text starts the name ("Select Frameworks", as Select reads its
  // placeholder before the label): a button's visible text is its label, so a name without
  // it fails WCAG 2.5.3 and voice control misses "click Select".
  const namedByPlaceholder = hasPlaceholder && count === 0
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-chips-trigger"
      className={cn(
        "flex h-6 min-w-6 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-dashed text-muted-foreground",
        // Square with the + alone. With the hint the + keeps its 4px inset (5 from the dash's
        // outer edge, as in the square) and the text pads 8 at the end. Whether a chip is
        // there is read in CSS (a chip before the button), never from state, so the server's
        // HTML is already right and nothing jumps when the page hydrates.
        hasPlaceholder && "gap-1 ps-1 pe-2 [[data-slot=combobox-chip]~&]:gap-0 [[data-slot=combobox-chip]~&]:px-0",
        // A step lighter than --input-action (gray-400/500, both themes): gray-300/400 on
        // light, a step toward the page on dark (gray-500/600). Primitives, as Switch's
        // thumb: no semantic token sits on those steps.
        "border-[color-mix(in_oklab,var(--color-gray-300),var(--color-gray-400))] dark:border-[color-mix(in_oklab,var(--color-gray-500),var(--color-gray-600))]",
        // Never lit while disabled; the field fades as a whole, so the + does not fade again.
        "not-data-disabled:not-data-readonly:hover:bg-accent not-data-disabled:not-data-readonly:hover:text-foreground not-data-disabled:not-data-readonly:active:bg-accent-active data-popup-open:bg-accent data-popup-open:text-foreground",
        // Read-only (Combobox readOnly): nothing to add, so the + is not drawn (sr-only), yet it
        // stays the field's one Tab stop, as a native readonly input stays focusable: a screen
        // reader hears "read-only", how many are chosen, and the Left Arrow reaches the chips.
        // Its focus is drawn on the whole field (ComboboxChips), as Input's.
        "data-readonly:sr-only",
        "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring",
        "data-disabled:cursor-not-allowed",
        "forced-colors:border-[CanvasText]",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        const back = event.key === chipNavigationKeys(direction)[0]
        if (!back && event.key !== "Home") return
        const chips = event.currentTarget.parentElement?.querySelectorAll<HTMLElement>("[data-slot=combobox-chip]")
        const target = back ? chips?.[chips.length - 1] : chips?.[0]
        if (!target) return
        event.preventDefault()
        target.focus()
      }}
      // The description joins the one Base UI wires from a Field (aria-describedby wins
      // over aria-description, so it has to be an id in the same list).
      // Our name and description are added on top of Base UI's props, and a `render` passed
      // in receives them too (composeRender), so a custom button never loses them.
      render={composeRender(render, <button />, (renderProps) => {
        const id = (renderProps.id as string | undefined) ?? ownId
        // The label's ids from a Field, or the button itself, whose aria-label a reference
        // to its own id reads.
        const labelledBy = renderProps["aria-labelledby"] ?? (renderProps["aria-label"] ? id : undefined)
        return {
          ...renderProps,
          id,
          "aria-labelledby": namedByPlaceholder
            ? [placeholderId, labelledBy].filter(Boolean).join(" ")
            : renderProps["aria-labelledby"],
          "aria-describedby":
            [renderProps["aria-describedby"], description ? descriptionId : null].filter(Boolean).join(" ") || undefined,
        }
      })}
      {...props}
    >
      <SmallPlusIcon />
      {hasPlaceholder && (
        <span
          id={placeholderId}
          data-slot="combobox-chips-placeholder"
          className="min-w-0 truncate text-caption [[data-slot=combobox-chip]~[data-slot=combobox-chips-trigger]>&]:hidden"
        >
          {placeholder}
        </span>
      )}
      {description && (
        <span id={descriptionId} hidden>
          {description}
        </span>
      )}
    </ComboboxPrimitive.Trigger>
  )
}

/**
 * A text field among the chips, as shadcn's: typing filters the list, Backspace in an
 * empty field removes the last chip, ← moves into the chips. Our examples use
 * ComboboxChipsTrigger + ComboboxSearch instead; this keeps pasted code working.
 */
function ComboboxChipsInput({ className, ...props }: Omit<ComboboxPrimitive.Input.Props, "className"> & { className?: string }) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-chip-input"
      className={cn("h-6 min-w-16 flex-1 bg-transparent ps-1 outline-none placeholder:text-muted-foreground", className)}
      {...props}
    />
  )
}

/** shadcn's: a ref for ComboboxContent's `anchor`. ComboboxChips anchors the list by itself. */
function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null)
}

export {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxChipsTrigger,
  ComboboxClear,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSearch,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
}
