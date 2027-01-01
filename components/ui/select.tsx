"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "@base-ui/react/select"
import { useDirection } from "@base-ui/react/direction-provider"
import { mergeProps } from "@base-ui/react/merge-props"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// the line at 1.5px for the size drawn: 2.25 at 16px, 2.571 at 14, 3 at 12.

/**
 * cn() for a Base UI part, whose className may be a function of the part's state
 * (`className={(state) => state.checked ? "…" : "…"}`): cn() would drop a function
 * silently. Kept in this file, not lib/utils, so the component installs into a
 * project whose utils predate it.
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

// A select with our own list. The trigger is Native Select's surface, so the two
// match in a form. With a mouse or the keyboard the list opens over the trigger, the
// chosen item's text on the trigger's text, so the pointer is already on it (Base UI's
// alignItemWithTrigger); on touch or without room, it opens below.
//
//   const items = [{ label: "Apple", value: "apple" }, …]
//   <Select items={items} defaultValue="apple">
//     <SelectTrigger aria-label="Fruit"><SelectValue /></SelectTrigger>
//     <SelectContent>
//       {items.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
//     </SelectContent>
//   </Select>

type SelectSize = "xs" | "sm" | "default" | "lg"

// The list is portaled, away from the trigger, so the trigger's size reaches the items
// through the root: an item is 4px shorter than the trigger, its text where the
// trigger's is.
const SelectSizeContext = React.createContext<{ size: SelectSize; setSize: (size: SelectSize) => void } | null>(null)

// The options from `items`, so the trigger can hold room for the longest label and
// show a label for each value; and whether several can be chosen.
interface SelectItemsContextValue {
  labels: React.ReactNode[]
  labelFor: (value: unknown) => React.ReactNode
  multiple: boolean
}
const SelectItemsContext = React.createContext<SelectItemsContextValue>({
  labels: [],
  labelFor: (value) => String(value),
  multiple: false,
})

type SelectRootProps = SelectPrimitive.Root.Props<unknown>
type SelectItems = SelectRootProps["items"]

function entriesOf(items: SelectItems): [unknown, React.ReactNode][] {
  if (!items) return []
  if (!Array.isArray(items)) return Object.entries(items as Record<string, React.ReactNode>)
  return items.flatMap((item: { label?: React.ReactNode; value?: unknown; items?: SelectItems }) =>
    item.items ? entriesOf(item.items) : [[item.value, item.label] as [unknown, React.ReactNode]],
  )
}

function Select<Value, Multiple extends boolean | undefined = false>(props: SelectPrimitive.Root.Props<Value, Multiple>) {
  const [size, setSize] = React.useState<SelectSize>("default")
  const context = React.useMemo(() => ({ size, setSize }), [size])
  const multiple = Boolean(props.multiple)
  const { items, isItemEqualToValue, itemToStringLabel } = props as SelectRootProps
  const options = React.useMemo(() => {
    const entries = entriesOf(items)
    // A value's label: its item's, matched as Base UI matches the chosen item
    // (isItemEqualToValue, else the same value), so an object value that arrives as a
    // copy still finds it; then itemToStringLabel, then the value's own label.
    const equal = isItemEqualToValue ?? Object.is
    const labelFor = (value: unknown): React.ReactNode => {
      const entry = entries.find(([itemValue]) => equal(itemValue, value))
      if (entry) return entry[1]
      if (itemToStringLabel) return itemToStringLabel(value)
      if (value && typeof value === "object" && "label" in value) return (value as { label: React.ReactNode }).label
      return String(value)
    }
    return { labels: entries.map(([, label]) => label), labelFor, multiple }
  }, [items, isItemEqualToValue, itemToStringLabel, multiple])
  return (
    <SelectSizeContext.Provider value={context}>
      <SelectItemsContext.Provider value={options}>
        <SelectPrimitive.Root {...props} />
      </SelectItemsContext.Provider>
    </SelectSizeContext.Provider>
  )
}

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return <SelectPrimitive.Group data-slot="select-group" className={mergeClassName("flex flex-col", className)} {...props} />
}

// Several chosen (multiple): the first one's label and how many more, "Apple (+2 more)",
// as Base UI's own example; it always fits one line. English by default: pass
// `formatMore` to translate it, or children (a function of the value) to draw your own.
// Chips with a remove button need a text field, so they belong to a Combobox.
const defaultFormatMore = (count: number) => ` (+${count} more)`

// The trigger is as wide as its longest label (and the placeholder), as a native
// <select> is, so it never changes width with the choice: every label sits in the
// same grid cell, invisible, under the value. They are out of the accessibility tree
// (visibility: hidden) and truncate like the value, so a trigger given a narrower
// width (w-40) still cuts the text instead of growing. With several chosen, each
// label is measured with the longest "(+N more)".
function SelectValue({
  className,
  placeholder,
  children,
  formatMore = defaultFormatMore,
  ...props
}: SelectPrimitive.Value.Props & { formatMore?: (count: number) => React.ReactNode }) {
  const { labels, labelFor, multiple } = React.useContext(SelectItemsContext)
  // Every value shows its item's label, so an object value reads as its label, never as JSON.
  const content =
    children ??
    (multiple
      ? (value: unknown[] | null) => {
          if (!value?.length) return placeholder
          if (value.length === 1) return labelFor(value[0])
          return (
            <>
              {labelFor(value[0])}
              {formatMore(value.length - 1)}
            </>
          )
        }
      : (value: unknown) => (value == null ? placeholder : labelFor(value)))
  const sized = multiple && labels.length > 1
    ? labels.map((label) => (
        <>
          {label}
          {formatMore(labels.length - 1)}
        </>
      ))
    : labels
  const sizers = placeholder == null ? sized : [placeholder, ...sized]
  const cell = "col-start-1 row-start-1 min-w-0 truncate"
  return (
    <span data-slot="select-value-sizer" className="grid min-w-0 flex-1 text-start">
      <SelectPrimitive.Value data-slot="select-value" placeholder={placeholder} className={mergeClassName(cell, className)} {...props}>
        {content}
      </SelectPrimitive.Value>
      {sizers.map((label, index) => (
        <span key={index} aria-hidden="true" className={cn(cell, "invisible")}>
          {label}
        </span>
      ))}
    </span>
  )
}

const selectTriggerVariants = cva(
  [
    "relative inline-flex w-fit min-w-0 cursor-pointer items-center gap-2 whitespace-nowrap select-none",
    // 16px on phones (iOS zooms into smaller fields); 14px from md up. The list's
    // items use the same size, so the chosen item's text lands on the trigger's.
    "font-sans text-body text-foreground md:text-body-sm",
    // No value yet: the placeholder reads muted, as Input's.
    "**:data-placeholder:text-muted-foreground",
    // Focus as Input: 2px from the edge to 1px outside it, at once (no transition).
    "outline-none outline-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-1",
    // Invalid is never red alone: pair it with a FieldError message.
    "aria-invalid:outline-destructive",
    // Disabled stays focusable (aria-disabled, below), so it is styled from Base UI's
    // data-disabled, never :disabled.
    "data-disabled:cursor-not-allowed data-disabled:opacity-60",
    "data-readonly:cursor-default",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    // Forced colors drop fills and shadows: a system-colour border keeps the edge;
    // disabled turns GrayText instead of fading, as Native Select does.
    "forced-colors:border forced-colors:border-[CanvasText]",
    "forced-colors:data-disabled:opacity-100 forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:text-[GrayText]",
  ],
  {
    variants: {
      // Native Select's three surfaces.
      variant: {
        soft: [
          "bg-soft shadow-soft",
          "not-data-disabled:not-data-readonly:not-focus-visible:not-aria-invalid:hover:shadow-soft-hover",
          "aria-invalid:shadow-soft-invalid not-data-disabled:not-data-readonly:not-focus-visible:aria-invalid:hover:shadow-soft-invalid-hover",
          "data-readonly:bg-muted data-readonly:shadow-[inset_0_0_0_1px_var(--soft-ring)]",
        ],
        outline: [
          "border border-outline-border bg-outline-fill",
          "not-data-disabled:not-data-readonly:hover:bg-accent not-data-disabled:not-data-readonly:active:bg-outline-fill-active",
          "aria-invalid:border-destructive",
        ],
        secondary: [
          "bg-secondary font-medium text-secondary-foreground",
          "not-data-disabled:not-data-readonly:hover:bg-secondary-hover not-data-disabled:not-data-readonly:active:bg-secondary-active",
          "aria-invalid:inset-ring aria-invalid:inset-ring-destructive",
        ],
      },
      // Button's and Input's heights and padding; the chevron sits as far from the end as from the top and bottom.
      size: {
        xs: "h-7 gap-1.5 ps-2.5 pe-1.75 md:text-caption [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]",
        sm: "h-8 ps-3 pe-2 md:pe-2.25 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] md:[&_svg:not([class*='size-'])]:size-3.5 md:[&_svg:not([class*='size-'])]:[stroke-width:2.571]",
        default: "h-9 ps-3 pe-2.5 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25]",
        lg: "h-10 ps-3.5 pe-3 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25]",
      },
      shape: {
        default: "rounded-lg",
        pill: "rounded-full",
      },
    },
    compoundVariants: [
      // A pill needs more room at the ends, or the text runs into the curve (Input's).
      { shape: "pill", size: "xs", className: "ps-3" },
      { shape: "pill", size: "sm", className: "ps-3.5" },
      { shape: "pill", size: "default", className: "ps-4" },
      { shape: "pill", size: "lg", className: "ps-5" },
    ],
    defaultVariants: { variant: "soft", size: "default", shape: "default" },
  },
)

function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function ChevronUpIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m18 15-6-6-6 6" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

export interface SelectTriggerProps
  extends Omit<SelectPrimitive.Trigger.Props, "className">,
    VariantProps<typeof selectTriggerVariants> {
  className?: string
}

// A disabled trigger stays in the Tab order, as every inactive control of ours, so a
// Tooltip can say why: Base UI keeps it disabled (it never opens, its form value is
// not sent, data-disabled) but makes it a native disabled button, out of reach. The
// button is rendered without that attribute and with aria-disabled instead.
// VoiceOver reads it as "…, dimmed clickable, list box pop-up collapsed, combo box".
// "clickable" is Safari's: removing the click handler
// did not change it. Nothing opens it.
// A `render` passed in gets the same props (composeRender), so a custom trigger stays in
// the Tab order too.
function triggerProps(props: Record<string, unknown>, state: SelectPrimitive.Trigger.State) {
  return state.disabled ? { ...props, disabled: undefined, tabIndex: 0, "aria-disabled": "true" } : props
}

// The accessible name the trigger would get: aria-label, the text aria-labelledby points
// at, or a <label for>. Its value is not a name. Enough for a development warning, not
// a full name computation (Combobox's).
function nameOf(element: HTMLElement) {
  const label = element.getAttribute("aria-label")?.trim()
  if (label) return label
  const ids = element.getAttribute("aria-labelledby")?.split(/\s+/).filter(Boolean) ?? []
  const text = ids
    .map((id) => document.getElementById(id))
    .filter((node) => node && node !== element && !element.contains(node))
    .map((node) => node?.textContent?.trim() ?? "")
    .join(" ")
    .trim()
  if (text) return text
  return element.id ? (document.querySelector(`label[for="${CSS.escape(element.id)}"]`)?.textContent?.trim() ?? "") : ""
}

// Development only: a trigger nothing names is read as its value alone ("Banana, combo
// box"), so nobody hears what is being chosen. After a frame, once Base UI has wired a
// FieldLabel.
function useNameWarning(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const frame = requestAnimationFrame(() => {
      const node = ref.current
      if (node && !nameOf(node)) {
        console.warn("YolkUI SelectTrigger: it has no name. Put it in a Field with a FieldLabel, or give it an aria-label.", node)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [ref])
}

function SelectTrigger({ className, variant, size, shape, children, render, ref, ...props }: SelectTriggerProps & { ref?: React.Ref<HTMLButtonElement> }) {
  const own = React.useRef<HTMLButtonElement | null>(null)
  useNameWarning(own)
  // Our ref and the caller's (a TooltipTrigger passes one) both get the button.
  const joined = React.useCallback(
    (node: HTMLButtonElement | null) => {
      own.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLButtonElement | null>).current = node
    },
    [ref],
  )
  const context = React.useContext(SelectSizeContext)
  const resolvedSize = size ?? "default"
  const setSize = context?.setSize
  React.useLayoutEffect(() => setSize?.(resolvedSize), [setSize, resolvedSize])
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      // Not data-variant: a ButtonGroup reads that as a button's. A soft select is a
      // field to the group, as Input and Native Select are.
      data-select-variant={variant ?? "soft"}
      data-size={resolvedSize}
      data-shape={shape ?? "default"}
      className={mergeClassName(selectTriggerVariants({ variant, size, shape }), className)}
      render={composeRender(render, <button />, triggerProps)}
      ref={joined}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon data-slot="select-icon" className="flex text-muted-foreground forced-colors:text-[CanvasText]">
        <ChevronDownIcon />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

type SelectContentProps = SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "side" | "sideOffset" | "align" | "alignOffset" | "alignItemWithTrigger" | "collisionPadding"
  >

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  alignItemWithTrigger = true,
  collisionPadding = 8,
  ...props
}: SelectContentProps) {
  // Portaled into <body>: Floating UI reads start and end from the positioner's own
  // direction, so inside an RTL box on an LTR page align="start" took the trigger's
  // left edge. DirectionProvider's direction goes on it, only
  // for RTL, as Navigation Menu's and Popover's.
  const rtl = useDirection() === "rtl" ? { dir: "rtl" as const } : {}
  const size = React.useContext(SelectSizeContext)?.size ?? "default"
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        {...rtl}
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        collisionPadding={collisionPadding}
        className="z-50 outline-none select-none"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          data-size={size}
          className={mergeClassName(
            cn(
              // --popover with a hairline and a shadow; its corner is the trigger's 8, and an
              // item 4 inside is 8 - 4, so the curves stay parallel. At least as wide as the trigger.
              // Never wider or taller than the room the viewport leaves: a long item truncates.
              "relative flex max-h-(--available-height) max-w-(--available-width) min-w-(--anchor-width) flex-col rounded-lg bg-popover p-1 text-popover-foreground",
              "shadow-(--popover-shadow) ring-1 ring-hairline",
              // On dark --accent (the item's hover) sits half a step above --popover and
              // barely shows; the list points it at --muted, a full step above.
              "dark:[--accent:var(--muted)]",
              "font-sans text-body md:text-body-sm",
              // Opens with a 150ms fade and scale from 95%, as Tooltip. Not when it opens
              // over the trigger (side "none"): the list must land where the trigger is.
              "origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out",
              "data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
              "data-[side=none]:duration-0 data-[side=none]:data-starting-style:scale-100 data-[side=none]:data-ending-style:scale-100",
              "motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:scale-100",
              "outline-none forced-colors:border forced-colors:border-[CanvasText]",
            ),
            className,
          )}
          {...props}
        >
          <SelectScrollUpButton />
          {/* The list scrolls, not the popup (Base UI scrolls the list when there is one),
              so the arrows stay put over its ends. */}
          <SelectPrimitive.List data-slot="select-list" className="min-h-0 overflow-y-auto overscroll-contain scroll-py-6">
            <ListName />
            {children}
          </SelectPrimitive.List>
          <SelectScrollDownButton />
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

// The list takes the trigger's name, so a screen reader says what it is choosing
// ("Fruit, list box") as the WAI-ARIA select-only combobox does. Base UI names the
// trigger, from a FieldLabel or an aria-label, but leaves the list unnamed. Read
// once the list is open, from the trigger that controls it.
function ListName() {
  const ref = React.useRef<HTMLSpanElement>(null)
  React.useEffect(() => {
    // The trigger points at the list a render after the list mounts, so look again
    // for a few frames.
    let frame = 0
    let tries = 0
    const name = () => {
      const list = ref.current?.closest("[role=listbox]")
      if (!list?.id || list.hasAttribute("aria-labelledby") || list.hasAttribute("aria-label")) return
      const trigger = document.querySelector(`[aria-controls~="${CSS.escape(list.id)}"]`)
      if (!trigger) {
        if (++tries < 10) frame = requestAnimationFrame(name)
        return
      }
      const labelledBy = trigger.getAttribute("aria-labelledby")
      const label = trigger.getAttribute("aria-label")
      if (labelledBy) list.setAttribute("aria-labelledby", labelledBy)
      else if (label) list.setAttribute("aria-label", label)
    }
    frame = requestAnimationFrame(name)
    return () => cancelAnimationFrame(frame)
  }, [])
  return <span ref={ref} hidden />
}

// Item heights and start padding by the trigger's size: 4px shorter than it, the
// text at the trigger's padding minus the list's 4.
const itemSize = cn(
  "h-8 gap-2 ps-2 pe-2 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] md:[&_svg:not([class*='size-'])]:size-3.5 md:[&_svg:not([class*='size-'])]:[stroke-width:2.571]",
  "in-data-[size=xs]:h-6 in-data-[size=xs]:gap-1.5 in-data-[size=xs]:ps-1.5 in-data-[size=xs]:pe-1.5 in-data-[size=xs]:md:text-caption in-data-[size=xs]:[&_svg:not([class*='size-'])]:size-3.5 in-data-[size=xs]:[&_svg:not([class*='size-'])]:[stroke-width:2.571]",
  "in-data-[size=sm]:h-7",
  "in-data-[size=lg]:h-9 in-data-[size=lg]:ps-2.5 in-data-[size=lg]:pe-2.5",
)

function SelectLabel({ className, ...props }: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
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

function SelectItem({ className, children, ...props }: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={mergeClassName(
        cn(
          "relative flex w-full cursor-default items-center rounded-sm outline-none select-none",
          itemSize,
          // The highlighted item (pointer or arrow keys) takes --accent, Button's ghost hover.
          "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
          // Disabled fades as everywhere and is skipped by the arrow keys (Base UI).
          "data-disabled:cursor-not-allowed data-disabled:opacity-60",
          "[&_svg]:pointer-events-none [&_svg]:shrink-0",
          // Forced colors: the highlighted item is the system's selection colour.
          "forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText] forced-colors:data-highlighted:forced-color-adjust-none",
          "forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:opacity-100",
        ),
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText data-slot="select-item-text" className="min-w-0 flex-1 truncate">
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator data-slot="select-item-indicator" className="flex">
        <CheckIcon />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({ className, ...props }: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={mergeClassName("pointer-events-none -mx-1 my-1 h-px bg-border forced-colors:bg-[CanvasText]", className)}
      {...props}
    />
  )
}

// Shown at an end that has more items beyond it; hovering one scrolls the list.
// Base UI positions them (absolute, over the list's ends) and leaves them out on
// touch, where the list scrolls by hand.
const scrollArrow =
  "inset-x-0 z-10 flex h-6 cursor-default items-center justify-center bg-popover text-muted-foreground [&_svg]:size-4 [&_svg]:[stroke-width:2.25]"

function SelectScrollUpButton({ className, ...props }: SelectPrimitive.ScrollUpArrow.Props) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={mergeClassName(cn(scrollArrow, "top-0 rounded-t-lg"), className)}
      {...props}
    >
      <ChevronUpIcon />
    </SelectPrimitive.ScrollUpArrow>
  )
}

function SelectScrollDownButton({ className, ...props }: SelectPrimitive.ScrollDownArrow.Props) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={mergeClassName(cn(scrollArrow, "bottom-0 rounded-b-lg"), className)}
      {...props}
    >
      <ChevronDownIcon />
    </SelectPrimitive.ScrollDownArrow>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  selectTriggerVariants,
}
export type { SelectContentProps }
