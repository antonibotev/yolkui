"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const toggleVariants = cva(
  [
    "inline-flex shrink-0 cursor-pointer items-center justify-center",
    "font-sans text-label whitespace-nowrap",
    // transition-colors minus outline-color, as Button: the focus outline appears at once.
    "transition-[color,background-color,border-color,text-decoration-color,fill,stroke] duration-150",
    // Icons follow Button: 16px at every size but xs, never scaled with the toggle,
    // and an icon that sets its own size-* keeps it.
    "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] [&_svg]:shrink-0 [&_svg]:pointer-events-none",
    // Off rests at --muted-foreground, so on (full-strength text on a fill) reads
    // as a change of state in the text too, not only in the fill.
    "text-muted-foreground data-pressed:text-foreground",
    // Hover only while off: on keeps its fill, so a hovered toggle never looks
    // pressed and a pressed one never looks merely hovered. Pressing an on toggle
    // darkens it a step (each variant below). Guarded with
    // not-aria-disabled: an inactive toggle keeps pointer events (for a tooltip).
    "not-aria-disabled:not-data-pressed:hover:bg-accent not-aria-disabled:not-data-pressed:hover:text-foreground",
    "not-aria-disabled:not-data-pressed:active:bg-accent-active not-aria-disabled:not-data-pressed:active:text-foreground",
    "focus-visible:text-foreground",
    // Button's focus: an outline, never a ring (forced colors drops box-shadows), and
    // outline-none at rest, never outline-hidden (forced colors paints it).
    "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    // Disabled stays focusable (aria-disabled) and fades to 60% once: the text goes to
    // full strength first, so two fades never stack.
    "aria-disabled:cursor-not-allowed aria-disabled:opacity-60 aria-disabled:text-foreground",
    // Forced colors drops fills: a ButtonBorder edge, the pressed toggle in Highlight
    // (as the selected Tabs and SegmentedControl item), GrayText when disabled.
    "forced-colors:border forced-colors:border-[ButtonBorder]",
    "forced-colors:data-pressed:forced-color-adjust-none forced-colors:data-pressed:bg-[Highlight]! forced-colors:data-pressed:text-[HighlightText]! forced-colors:data-pressed:border-[Highlight]",
    "forced-colors:aria-disabled:text-[GrayText] forced-colors:aria-disabled:border-[GrayText] forced-colors:aria-disabled:opacity-100",
    // The pressed fill and text are important, so the hover and press fills never
    // replace them under the pointer; a disabled pressed toggle stays GrayText on Canvas.
    "forced-colors:aria-disabled:data-pressed:bg-[Canvas]! forced-colors:aria-disabled:data-pressed:text-[GrayText]!",
  ],
  {
    variants: {
      // shadcn's names: default (no fill at rest, pressed in when on) and outline;
      // ghost is ours, for the state of an item with fill.
      variant: {
        // On is pressed in: --secondary-active, a step darker than hover (--accent).
        // Pressing it while on darkens it a step (--toggle-active), so the press is
        // answered both ways; hovering it while on changes nothing.
        default: "bg-transparent data-pressed:bg-secondary-active not-aria-disabled:data-pressed:active:bg-toggle-active",
        // Outline keeps Button's outline edge and fill, and on fills a step lighter
        // (--secondary-hover), so the border still reads.
        outline: [
          "border border-outline-border bg-outline-fill data-pressed:bg-secondary-hover",
          "not-aria-disabled:not-data-pressed:active:bg-outline-fill-active not-aria-disabled:data-pressed:active:bg-secondary-active",
        ],
        // No fill when on either: the state is in the icon (pair it with fill) and
        // the full-strength text. With no fill to keep, hover and press show on as
        // well as off, as on a ghost Button.
        ghost: "bg-transparent not-aria-disabled:hover:bg-accent not-aria-disabled:active:bg-accent-active",
      },
      // The icon fills while on: for the state of an item (saved, starred, pinned),
      // where the shape carries the state. Use an icon that has a filled form.
      fill: {
        true: "data-pressed:[&_svg]:fill-current",
        false: "",
      },
      // Button's sizes and padding: the side holding an icon is tighter. An icon
      // alone makes a square, so shadcn's <Toggle aria-label="Bold"><Bold /></Toggle>
      // needs no size of its own. :not(:only-child) keeps the side rules off it.
      size: {
        xs: [
          "h-7 gap-1 px-2.5 text-label-sm [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]",
          "has-[>svg:first-child:not(:only-child)]:ps-2 has-[>svg:last-child:not(:only-child)]:pe-2 has-[>svg:only-child]:w-7 has-[>svg:only-child]:px-0",
        ],
        sm: [
          "h-8 gap-1 px-3 [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]",
          "has-[>svg:first-child:not(:only-child)]:ps-2 has-[>svg:last-child:not(:only-child)]:pe-2 has-[>svg:only-child]:w-8 has-[>svg:only-child]:px-0",
        ],
        default: [
          "h-9 gap-2 px-4",
          "has-[>svg:first-child:not(:only-child)]:ps-3 has-[>svg:last-child:not(:only-child)]:pe-3 has-[>svg:only-child]:w-9 has-[>svg:only-child]:px-0",
        ],
        lg: [
          "h-10 gap-2.5 px-6",
          "has-[>svg:first-child:not(:only-child)]:ps-4 has-[>svg:last-child:not(:only-child)]:pe-4 has-[>svg:only-child]:w-10 has-[>svg:only-child]:px-0",
        ],
      },
      shape: {
        default: "rounded-lg",
        pill: "rounded-full",
      },
    },
    defaultVariants: { variant: "default", size: "default", shape: "default", fill: false },
  },
)

// As in Button: CSS counts elements, not text nodes, so bare text is wrapped in a
// span and an icon beside it is genuinely first or last for the padding rules.
// Adjacent strings and numbers share one span.
function wrapText(children: React.ReactNode) {
  const result: React.ReactNode[] = []
  let text: string[] = []
  const flush = () => {
    if (text.length === 0) return
    result.push(<span key={`text-${result.length}`}>{text.join("")}</span>)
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

/** An icon-only toggle with no label is announced as just "toggle button". */
function useNameWarning(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    // After a frame, once a Tooltip (type="label") has wired aria-labelledby.
    const frame = requestAnimationFrame(() => {
      const node = ref.current
      if (!node) return
      const named =
        node.textContent?.trim() ||
        node.getAttribute("aria-label")?.trim() ||
        node.getAttribute("aria-labelledby")?.trim() ||
        node.getAttribute("title")?.trim()
      if (!named) console.warn("YolkUI Toggle: it has no name. Give an icon-only toggle an aria-label.", node)
    })
    return () => cancelAnimationFrame(frame)
  }, [ref])
}

/** A ghost toggle without fill shows on only by its text: too weak a signal alone. */
function useGhostWarning(variant: ToggleProps["variant"], fill: boolean) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    if (variant === "ghost" && !fill) {
      console.warn('YolkUI Toggle: variant="ghost" has no background when on. Pass fill, so the icon shows the state.')
    }
  }, [variant, fill])
}

export interface ToggleProps
  extends Omit<TogglePrimitive.Props, "className">,
    Omit<VariantProps<typeof toggleVariants>, "fill"> {
  className?: string
  /** Fills the icon while pressed, for the state of an item: saved, starred, pinned. Use an icon that has a filled form. */
  fill?: boolean
}

function Toggle({
  className,
  variant,
  size,
  shape,
  fill = false,
  disabled = false,
  onPressedChange,
  children,
  ref,
  ...props
}: ToggleProps & { ref?: React.Ref<HTMLButtonElement> }) {
  const toggleRef = React.useRef<HTMLButtonElement | null>(null)
  useNameWarning(toggleRef)
  useGhostWarning(variant, fill)
  // Our ref and the caller's (a TooltipTrigger passes one) both get the button.
  const mergedRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      toggleRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLButtonElement | null>).current = node
    },
    [ref],
  )
  return (
    <TogglePrimitive
      ref={mergedRef}
      data-slot="toggle"
      data-variant={variant ?? "default"}
      data-size={size ?? "default"}
      data-shape={shape ?? "default"}
      data-fill={fill || undefined}
      // Base UI disables the button natively, which takes it out of the tab order.
      // Every inactive control here stays focusable, so a tooltip can say why on
      // keyboard focus too: aria-disabled, and the change is cancelled instead.
      aria-disabled={disabled || undefined}
      {...(disabled ? { "data-disabled": "" } : {})}
      onPressedChange={(pressed, details) => {
        if (disabled) {
          details.cancel()
          return
        }
        onPressedChange?.(pressed, details)
      }}
      className={cn(toggleVariants({ variant, size, shape, fill }), className)}
      {...props}
    >
      {wrapText(children)}
    </TogglePrimitive>
  )
}

export { Toggle, toggleVariants }
