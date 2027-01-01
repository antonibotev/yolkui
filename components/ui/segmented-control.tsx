"use client"

import * as React from "react"
import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { useDirection } from "@base-ui/react/direction-provider"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

/**
 * Picks one value from a few, and is never empty: a radio group drawn as Tabs are.
 * The track is the secondary button's fill, the selected item a soft surface that
 * slides to the new item, edge to edge. Sizes, padding and type match Button 1:1.
 * Screen readers hear "1 of 3, selected"; arrow keys move and select.
 */
const segmentedControlVariants = cva(
  [
    // Equal columns: every item is as wide as the widest (Apple HIG, Material 3), and
    // a control given a width shares it equally. isolate keeps the indicator inside.
    "relative isolate inline-grid h-(--segment-h) w-fit max-w-full grid-flow-col auto-cols-fr",
    "bg-segment-track font-medium",
    "forced-colors:border forced-colors:border-[ButtonBorder]",
  ],
  {
    variants: {
      // The size lives in variables on the control, so each item reads its own.
      size: {
        xs: "[--segment-h:--spacing(7)] text-label-sm [--segment-px:--spacing(2.5)] [--segment-icon-px:--spacing(2)] [--segment-gap:--spacing(1)]",
        sm: "[--segment-h:--spacing(8)] text-label [--segment-px:--spacing(3)] [--segment-icon-px:--spacing(2)] [--segment-gap:--spacing(1)]",
        default: "[--segment-h:--spacing(9)] text-label [--segment-px:--spacing(4)] [--segment-icon-px:--spacing(3)] [--segment-gap:--spacing(2)]",
        lg: "[--segment-h:--spacing(10)] text-label [--segment-px:--spacing(6)] [--segment-icon-px:--spacing(4)] [--segment-gap:--spacing(2.5)]",
      },
      shape: {
        default: "rounded-lg",
        pill: "rounded-full",
      },
    },
    defaultVariants: { size: "default", shape: "default" },
  },
)

interface ItemLikeProps {
  value?: unknown
  disabled?: boolean
  children?: React.ReactNode
  render?: unknown
}

/**
 * The `value` of the first item that can be picked, for a control given none. It
 * looks through wrappers (a Tooltip trigger's children or `render`), and skips a
 * disabled item, so the control never opens on an option the user cannot choose.
 */
function firstEnabledValue(children: React.ReactNode): string | undefined {
  for (const child of React.Children.toArray(children)) {
    if (!React.isValidElement<ItemLikeProps>(child)) continue
    const { value, disabled, children: inner, render } = child.props
    if (typeof value === "string") {
      if (!disabled) return value
      continue
    }
    const found = (React.isValidElement(render) ? firstEnabledValue(render) : undefined) ?? firstEnabledValue(inner)
    if (found !== undefined) return found
  }
  return undefined
}

interface SegmentedControlProps
  extends Omit<RadioGroup.Props<string>, "className">,
    VariantProps<typeof segmentedControlVariants> {
  className?: string
}

/**
 * In development, warns once when a group has no name: a reader hears "group" with
 * nothing to say what the options are for. aria-label, aria-labelledby, or an outer
 * fieldset with a legend (a FieldSet around it) all count.
 */
function useGroupNameWarning(ref: React.RefObject<HTMLElement | null>, component: string) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const frame = requestAnimationFrame(() => {
      const group = ref.current
      if (!group) return
      const text = (element: Element | null | undefined) => element?.textContent?.trim() ?? ""
      const nameOf = (element: Element) =>
        (element.getAttribute("aria-label")?.trim() ?? "") +
        (element.getAttribute("aria-labelledby") ?? "")
          .split(/\s+/)
          .map((id) => text(id ? document.getElementById(id) : null))
          .join("")
      const fieldset = group.parentElement?.closest("fieldset")
      const outer = fieldset ? nameOf(fieldset) + text(fieldset.querySelector(":scope > legend")) : ""
      if (!nameOf(group) && !outer) {
        console.warn(`YolkUI ${component}: the group has no name. Pass aria-label, or put it in a FieldSet with a FieldLegend.`, group)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [ref, component])
}

function SegmentedControl({
  className,
  size,
  shape,
  value,
  defaultValue,
  onValueChange,
  onKeyDownCapture,
  children,
  ...props
}: SegmentedControlProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  useGroupNameWarning(rootRef, "SegmentedControl")
  const direction = useDirection()

  // Arrow keys reach a disabled item. Base UI's radio group skips anything with
  // aria-disabled and has no option to keep it, so the two moves that touch one are
  // ours: onto a disabled item, focus without selecting; off it, focus and select
  // the next. Every other move stays Base UI's.
  const handleKeyDown: NonNullable<RadioGroup.Props<string>["onKeyDownCapture"]> = (event) => {
    onKeyDownCapture?.(event)
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    const step = { ArrowDown: 1, ArrowUp: -1, ArrowRight: direction === "rtl" ? -1 : 1, ArrowLeft: direction === "rtl" ? 1 : -1 }[event.key]
    if (!step || !rootRef.current) return
    const items = Array.from(rootRef.current.querySelectorAll<HTMLElement>("[data-slot=segmented-control-item]"))
    const from = items.indexOf(document.activeElement as HTMLElement)
    if (from === -1) return
    const target = items[(from + step + items.length) % items.length]
    const isDisabled = (item: HTMLElement) => item.getAttribute("aria-disabled") === "true"
    if (!isDisabled(target) && !isDisabled(items[from])) return
    event.preventDefault()
    event.stopPropagation()
    target.focus()
    // Selects it, through Base UI's own click handling (a disabled item ignores it).
    if (!isDisabled(target)) target.click()
  }
  // Never empty: with neither value nor defaultValue the first enabled item is selected.
  const [internal, setInternal] = React.useState(() => defaultValue ?? firstEnabledValue(children))
  const current = value ?? internal

  // The sliding surface: measure the checked item and hand its box to CSS. Until
  // the first measure (server HTML, before hydration) the checked item draws the
  // surface itself, so the selection is never missing.
  React.useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const measure = () => {
      const item = root.querySelector<HTMLElement>("[data-slot=segmented-control-item][data-checked]")
      if (!item) {
        // A value no item has: hide the surface rather than leave it on the old item.
        delete root.dataset.indicator
        return
      }
      root.style.setProperty("--segment-left", `${item.offsetLeft}px`)
      root.style.setProperty("--segment-width", `${item.offsetWidth}px`)
      root.dataset.indicator = "ready"
    }
    measure()
    if (process.env.NODE_ENV !== "production" && !root.querySelector("[data-slot=segmented-control-item][data-checked]")) {
      console.warn(
        `SegmentedControl: no item is selected (value ${JSON.stringify(current)}). A segmented control is never empty; pass a value one of its items has.`,
      )
    }
    if (typeof ResizeObserver === "undefined") return
    // Watch the items as well as the control: an item added, removed or relabelled
    // moves the others without resizing a control given a width (w-full).
    const resize = new ResizeObserver(measure)
    const observeAll = () => {
      resize.disconnect()
      resize.observe(root)
      root.querySelectorAll("[data-slot=segmented-control-item]").forEach((item) => resize.observe(item))
    }
    observeAll()
    const mutation = new MutationObserver(() => {
      observeAll()
      measure()
    })
    mutation.observe(root, { childList: true, subtree: true })
    return () => {
      resize.disconnect()
      mutation.disconnect()
    }
  }, [current])

  return (
    <RadioGroup<string>
      ref={rootRef}
      data-slot="segmented-control"
      data-size={size ?? "default"}
      data-shape={shape ?? "default"}
      value={current}
      onValueChange={(next, details) => {
        if (value === undefined) setInternal(next)
        onValueChange?.(next, details)
      }}
      className={cn("group/segmented", segmentedControlVariants({ size, shape }), className)}
      onKeyDownCapture={handleKeyDown}
      {...props}
    >
      {/* Physical `left`, the one exception to logical properties: it takes
          offsetLeft, which is physical too, so in RTL the surface still lands on the
          checked item. inset-inline-start would mirror it to the wrong side. */}
      <span
        aria-hidden
        data-slot="segmented-control-indicator"
        className={cn(
          "pointer-events-none absolute inset-y-0 left-(--segment-left) -z-1 hidden w-(--segment-width) rounded-[inherit]",
          "bg-segment-indicator shadow-soft group-data-[indicator=ready]/segmented:block",
          "transition-[left,width] duration-200 ease-out motion-reduce:transition-none",
          "forced-colors:bg-[Highlight] forced-colors:forced-color-adjust-none",
        )}
      />
      {children}
    </RadioGroup>
  )
}

/** Wraps bare text in a span, so an icon is genuinely first or last for the padding rules. */
function wrapText(children: React.ReactNode) {
  const result: React.ReactNode[] = []
  let text: string[] = []
  const flush = () => {
    if (text.length === 0) return
    result.push(
      <span key={`text-${result.length}`} className="min-w-0 truncate">
        {text.join("")}
      </span>,
    )
    text = []
  }
  React.Children.toArray(children).forEach((child) => {
    if (typeof child === "string" || typeof child === "number") {
      text.push(String(child))
    } else {
      flush()
      result.push(child)
    }
  })
  flush()
  return result
}

interface SegmentedControlItemProps extends Omit<Radio.Root.Props<string>, "className"> {
  className?: string
}

/** Hands a node to a ref the caller passed, a function or an object. */
function setRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) (ref as React.RefObject<T | null>).current = value
}

/**
 * disabled keeps the item focusable, as every inactive control here: it is Base UI's
 * readOnly (arrow keys land on it, it is never selected) with aria-disabled, so a
 * tooltip on it can say why, on hover and on keyboard focus.
 */
function SegmentedControlItem({ className, children, disabled, readOnly, inputRef, ...props }: SegmentedControlItemProps) {
  const hiddenInputRef = React.useRef<HTMLInputElement>(null)

  // A disabled item is readOnly to Base UI (so it stays focusable), and a readOnly
  // radio that is checked would still submit. Disable its hidden input instead, as a
  // native disabled radio is left out of the form.
  React.useLayoutEffect(() => {
    if (hiddenInputRef.current) hiddenInputRef.current.disabled = !!disabled
  })
  const mergedInputRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      hiddenInputRef.current = node
      setRef(inputRef, node)
    },
    [inputRef],
  )

  return (
    <Radio.Root
      data-slot="segmented-control-item"
      inputRef={mergedInputRef}
      readOnly={disabled || readOnly}
      // Only when set: an undefined key would overwrite Base UI's own attribute (a
      // disabled SegmentedControl marks every item).
      {...(disabled && { "aria-disabled": true, "data-disabled": "" })}
      className={cn(
        "relative inline-flex h-full min-w-0 cursor-pointer items-center justify-center gap-(--segment-gap) rounded-[inherit] whitespace-nowrap",
        "px-(--segment-px) has-[>svg:first-child]:ps-(--segment-icon-px) has-[>svg:last-child]:pe-(--segment-icon-px)",
        // An icon-only item is square: as wide as the control is high. A width, not
        // aspect-square: Safari leaves a width drawn from the height out of the grid's
        // column sizing, so the control came out 32 wide and its items overlapped.
        "has-[>svg:only-child]:w-(--segment-h) has-[>svg:only-child]:px-0",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] in-data-[size=xs]:[&_svg:not([class*='size-'])]:size-3.5 in-data-[size=xs]:[&_svg:not([class*='size-'])]:[stroke-width:2.571] in-data-[size=sm]:[&_svg:not([class*='size-'])]:size-3.5 in-data-[size=sm]:[&_svg:not([class*='size-'])]:[stroke-width:2.571]",
        // Before the indicator is measured the checked item draws the surface.
        "[[data-slot=segmented-control]:not([data-indicator=ready])_&]:data-checked:bg-segment-indicator [[data-slot=segmented-control]:not([data-indicator=ready])_&]:data-checked:shadow-soft",
        // Text rests at secondary's 65% (70% dark); hover and press only bring it to
        // full strength, never a fill. The sliding selection is the feedback.
        "text-secondary-foreground/65 dark:text-secondary-foreground/70",
        "not-data-disabled:hover:text-secondary-foreground focus-visible:text-secondary-foreground",
        "data-checked:text-soft-foreground transition-[color]",
        "outline-none focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring",
        "data-disabled:cursor-not-allowed data-disabled:text-secondary-foreground data-disabled:opacity-60",
        "forced-colors:data-checked:text-[HighlightText] forced-colors:data-checked:forced-color-adjust-none",
        "forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:opacity-100",
        className,
      )}
      {...props}
    >
      {wrapText(children)}
    </Radio.Root>
  )
}

export { SegmentedControl, SegmentedControlItem, segmentedControlVariants }
export type { SegmentedControlProps, SegmentedControlItemProps }
