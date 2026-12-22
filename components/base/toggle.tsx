"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const toggleVariants = cva(
  [
    "inline-flex shrink-0 cursor-pointer items-center justify-center",
    "yk-toggle whitespace-nowrap",
    // transition-colors minus outline-color, as Button: the focus outline appears at once.
    "yk-toggle-motion",
    // Icons follow Button: 16px at every size but xs, never scaled with the toggle,
    // and an icon that sets its own size-* keeps it.
    "yk-toggle-icon [&_svg]:shrink-0 [&_svg]:pointer-events-none",
    "yk-toggle-surface",
    // Button's focus: an outline, never a ring (forced colors drops box-shadows), and
    // outline-none at rest, never outline-hidden (forced colors paints it).
    "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    // Disabled stays focusable (aria-disabled) and fades to 60% once: the text goes to
    // full strength first, so two fades never stack.
    "aria-disabled:cursor-not-allowed aria-disabled:opacity-60 yk-toggle-disabled",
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
        default: "yk-toggle-variant-default",
        // Outline keeps Button's outline edge and fill, and on fills a step lighter
        // (--secondary-hover), so the border still reads.
        outline: [
          "yk-toggle-variant-outline",
        ],
        // No fill when on either: the state is in the icon (pair it with fill) and
        // the full-strength text. With no fill to keep, hover and press show on as
        // well as off, as on a ghost Button.
        ghost: "yk-toggle-variant-ghost",
      },
      // The icon fills while on: for the state of an item (saved, starred, pinned),
      // where the shape carries the state. Use an icon that has a filled form.
      fill: {
        true: "yk-toggle-fill-true",
        false: "",
      },
      // Button's sizes and padding: the side holding an icon is tighter. An icon
      // alone makes a square, so shadcn's <Toggle aria-label="Bold"><Bold /></Toggle>
      // needs no size of its own. :not(:only-child) keeps the side rules off it.
      size: {
        xs: [
          "yk-toggle-size-xs",
        ],
        sm: [
          "yk-toggle-size-sm",
        ],
        default: [
          "yk-toggle-size-default",
        ],
        lg: [
          "yk-toggle-size-lg",
        ],
      },
      shape: {
        default: "yk-toggle-shape-default",
        pill: "yk-toggle-shape-pill",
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
