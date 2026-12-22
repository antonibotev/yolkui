"use client"

import * as React from "react"
import { Button as BaseButton } from "@base-ui/react/button"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// the line at 1.5px for the size drawn: 2.25 at 16px, 2.571 at 14, 3 at 12.

const buttonVariants = cva(
  [
    // Tailwind v4 dropped the pointer cursor from buttons; set it here so a copied
    // component behaves the same without a global CSS rule.
    "inline-flex shrink-0 cursor-pointer items-center justify-center",
    "yk-button",
    // A real outline, not a box-shadow ring: forced-colors mode (Windows High
    // Contrast) drops shadows, and the focus indicator would vanish with them.
    // outline-none at rest, not outline-hidden: forced colors paints Tailwind's
    // transparent outline-hidden, so every button wore a permanent second frame
    // that looked just like focus. Focus sets its own outline-solid.
    "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    // Forced-colors mode (Windows High Contrast) drops fills and shadows, and
    // preflight zeroes the border, so a filled button would be bare text. A border
    // there, in the system button colour, gives it its edge back.
    "forced-colors:border forced-colors:border-[ButtonBorder]",
    // Invalid, e.g. a button that opens a picker inside a form: a 1px --destructive
    // ring on the button's own edge, and the focus outline turns red too. As with
    // Input, red is never the only signal: pair it with a FieldError message.
    "aria-invalid:inset-ring aria-invalid:inset-ring-destructive aria-invalid:focus-visible:outline-destructive",
    // disabled is communicated with aria-disabled, so style that rather than :disabled.
    // Pointer events stay on so a tooltip can still open on hover; Base UI blocks
    // activation, and the variants guard their hover and press colours below.
    // Inactive states show the full-strength text (each variant sets it below):
    // fading the text and then the whole button stacked two fades and dropped
    // contrast to ~2:1. Disabled fades to 60% — neutrals keep about 4:1, colours
    // about 3:1. Loading does not fade at all: the work is still happening, so a
    // label beside the spinner stays readable (every variant clears 4.5:1); the
    // spinner and the progress cursor tell it apart from rest.
    "aria-disabled:not-aria-busy:cursor-not-allowed aria-disabled:not-aria-busy:opacity-60",
    // Forced colors greys a native disabled button with GrayText, but aria-disabled
    // is invisible to the browser, so it is set here. GrayText is the signal there:
    // the 60% fade on top would only cut its contrast. Loading stays as it is.
    "forced-colors:aria-disabled:not-aria-busy:text-[GrayText] forced-colors:aria-disabled:not-aria-busy:border-[GrayText] forced-colors:aria-disabled:not-aria-busy:opacity-100",
    "aria-busy:cursor-progress",
    // Loading never changes the width. The spinner sits in an overlay (the last
    // child, a span so the icon padding ignores it) with the button's own padding,
    // and the content underneath keeps its space. The DOM decides the layout, the
    // same svg:first-child the padding reads, so a label passed as an element
    // (<Trans>, <span>) is treated as text, never as an icon.
    "data-loading:relative",
    // An icon beside the label: the spinner takes the icon's spot and the icon turns
    // transparent; the label stays. A leading icon first, otherwise a trailing one
    // (an svg right before the overlay, with content before it).
    "data-loading:has-[>svg:first-child+:not([data-slot=spinner-overlay])]:[&>svg:first-child]:opacity-0",
    "data-loading:has-[>svg:first-child+:not([data-slot=spinner-overlay])]:[&>[data-slot=spinner-overlay]]:justify-start",
    "data-loading:not-has-[>svg:first-child+:not([data-slot=spinner-overlay])]:has-[>:not(svg)+svg+[data-slot=spinner-overlay]]:[&>svg:has(+[data-slot=spinner-overlay])]:opacity-0",
    "data-loading:not-has-[>svg:first-child+:not([data-slot=spinner-overlay])]:has-[>:not(svg)+svg+[data-slot=spinner-overlay]]:[&>[data-slot=spinner-overlay]]:justify-end",
    // No icon beside a label (text only, icon only): the spinner is centred and the
    // content turns transparent. Transparent, not hidden, so the label stays in the
    // accessible name.
    "data-loading:not-has-[>svg:first-child+:not([data-slot=spinner-overlay])]:not-has-[>:not(svg)+svg+[data-slot=spinner-overlay]]:[&>:not([data-slot=spinner-overlay])]:opacity-0",
  ],
  {
    variants: {
      // Hover and press are guarded with not-aria-disabled: an inactive button keeps
      // pointer events (for tooltips), so a bare hover: would still recolour it.
      // Text rests slightly faded and goes solid on hover, press, keyboard focus and
      // while inactive (those win on specificity, so dark: below never blocks them). Dark text on
      // light fills reads heavier, so it fades to 75% (soft lowest, 6.5:1); light
      // text fades to 85%. Destructive only to 90%: its pairs start near 5.5:1
      // and 85% would drop dark mode below 4.5:1. Dark accent (5.3:1) only to 95%.
      // While a menu, popover or dialog it opens is open, it keeps its hover fill and
      // full-strength text, so it reads as the open one. Read from aria-expanded, not
      // Base UI's data-popup-open: a Tooltip sets that on its trigger too, so a
      // disabled button lit up while the tooltip that explains it was showing.
      variant: {
        default: "yk-button-variant-default",
        secondary: "yk-button-variant-secondary",
        outline: "yk-button-variant-outline",
        soft: "yk-button-variant-soft",
        ghost: "yk-button-variant-ghost",
        destructive: "yk-button-variant-destructive",
        accent: "yk-button-variant-accent",
        "accent-soft": "yk-button-variant-accent-soft",
        brand: "yk-button-variant-brand",
        "brand-soft": "yk-button-variant-brand-soft",
        link: "yk-button-variant-link",
      },
      size: {
        xs: "yk-button-size-xs",
        sm: "yk-button-size-sm",
        default: "yk-button-size-default",
        lg: "yk-button-size-lg",
        "icon-xs": "yk-button-size-icon-xs",
        "icon-sm": "yk-button-size-icon-sm",
        icon: "yk-button-size-icon",
        "icon-lg": "yk-button-size-icon-lg",
      },
      // Pill rounds both ends fully; on an icon-only size it makes a circle.
      shape: {
        default: "yk-button-shape-default",
        pill: "yk-button-shape-pill",
      },
    },
    // xs (28) rounds a step less, 6 instead of 8: the same 8 on the smallest button
    // reads rounder than on the others.
    compoundVariants: [{ shape: "default", size: ["xs", "icon-xs"], className: "yk-button-shape-default-size-xs" }],
    defaultVariants: { variant: "default", size: "default", shape: "default" },
  },
)

/** Lucide's loader-circle at 16px, a 1.5px line like every glyph in the system. */
function Spinner() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      data-slot="spinner"
      // Reduced motion slows the spin rather than stopping it: a frozen arc no
      // longer reads as "working".
      className="animate-spin motion-reduce:animate-[spin_2s_linear_infinite]"
      aria-hidden="true"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  )
}

// The padding rules key off `svg:first-child` / `svg:last-child`, and CSS only
// counts elements — a bare text node is invisible to them, so a button with one
// leading icon would match *both* rules. Wrapping text in a span makes the label a
// real element, and the icon is then genuinely first or last. Adjacent strings and
// numbers share one span: `Delete {count} files` is three children, and a span
// each would put the button's gap between the words.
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

/** Icon-only buttons have no visible text, so without a label they are announced as just "button". */
function useIconOnlyLabelWarning(
  size: ButtonVariantProps["size"],
  label: string | undefined,
  labelledBy: string | undefined,
) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    if (size?.startsWith("icon") && !label && !labelledBy) {
      console.warn(`YolkUI Button: size="${size}" has no visible text. Pass aria-label or aria-labelledby.`)
    }
  }, [size, label, labelledBy])
}

// Loading is announced through a live region, and the button's name never changes:
// VoiceOver reads a changed name on the focused button, so loadingText in the name
// as well was heard twice ("Save changes, Saving changes", then "Saving changes"),
// and once more as "Save changes" when it ended. Other readers stay silent on a
// name change, and most ignore aria-busy on a button, so the region is the one
// channel that reaches all of them. One region serves every Button: inside the button it would join the name
// (and ARIA strips roles from a button's children), and as a sibling it would break
// ButtonGroup's :first-child and :last-child rules.
let announcer: HTMLElement | null = null

function getAnnouncer() {
  if (announcer?.isConnected) return announcer
  announcer = document.createElement("div")
  announcer.setAttribute("role", "status")
  announcer.setAttribute("aria-live", "polite")
  announcer.dataset.slot = "button-announcer"
  // The sr-only rules, inline: this element lives outside any stylesheet's reach.
  Object.assign(announcer.style, {
    position: "absolute",
    width: "1px",
    height: "1px",
    margin: "-1px",
    padding: "0",
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
    whiteSpace: "nowrap",
    border: "0",
  })
  document.body.append(announcer)
  return announcer
}

/** Says `text` once, politely, when loading starts; nothing when it ends. */
function useLoadingAnnouncement(loading: boolean, text: string) {
  // Only a change is news: a button that mounts already loading (a page restoring a
  // pending state) says nothing, or every such page would speak on load.
  const started = React.useRef(loading)
  // A region added at the moment it speaks is often missed, so it is made early.
  React.useEffect(() => {
    getAnnouncer()
  }, [])
  React.useEffect(() => {
    if (!loading) {
      started.current = false
      return
    }
    if (started.current) return
    const region = getAnnouncer()
    // Filled a beat later, so a region made just now is ready, and loading that ends
    // within 100ms says nothing.
    const timer = setTimeout(() => {
      region.textContent = text
    }, 100)
    return () => {
      clearTimeout(timer)
      // Cleared, so the next loading is a change and stale text is never read later.
      if (region.textContent === text) region.textContent = ""
    }
  }, [loading, text])
}

type ButtonVariantProps = VariantProps<typeof buttonVariants>

export interface ButtonProps
  extends Omit<BaseButton.Props, "className">,
    VariantProps<typeof buttonVariants> {
  className?: string
  /** Swaps an icon for a spinner (the leading one if both) or centres it over the content, and blocks activation without removing focus. */
  loading?: boolean
  /** What a screen reader announces when loading starts. The name stays as it is. Defaults to "Loading". */
  loadingText?: string
}

function Button({
  className,
  variant,
  size,
  shape,
  loading = false,
  loadingText = "Loading",
  disabled = false,
  children,
  ...props
}: ButtonProps) {
  const inactive = disabled || loading
  useIconOnlyLabelWarning(size, props["aria-label"], props["aria-labelledby"])
  useLoadingAnnouncement(loading, loadingText)

  return (
    <BaseButton
      // Keep the button focusable while inactive: it stays reachable by keyboard
      // and a tooltip can explain why it cannot be used. Base UI renders
      // aria-disabled and blocks activation instead of using the disabled attribute.
      focusableWhenDisabled
      disabled={inactive}
      aria-busy={loading || undefined}
      data-loading={loading || undefined}
      data-slot="button"
      // ButtonGroup reads data-variant to merge soft rings and colour its separators,
      // and data-shape to round them; all three let your own CSS target them.
      data-variant={variant ?? "default"}
      data-size={size ?? "default"}
      data-shape={shape ?? "default"}
      className={cn(buttonVariants({ variant, size, shape }), className)}
      {...props}
    >
      {wrapText(children)}
      {loading ? (
        // Last, and a span rather than an svg, so the leading-icon padding ignores it.
        // px-[inherit] lines the spinner up with the content: on the icon's spot when
        // there is one, otherwise centred.
        <span
          data-slot="spinner-overlay"
          className="absolute inset-0 flex items-center justify-center px-[inherit]"
        >
          <Spinner />
        </span>
      ) : null}
    </BaseButton>
  )
}

export interface ButtonLinkProps
  extends useRender.ComponentProps<"a">,
    VariantProps<typeof buttonVariants> {}

/**
 * A link styled as a button. Base UI's Button always sets role="button", which
 * would hide the link from assistive tech, so links get their own component: an
 * <a> by default, or your router's link through `render`, e.g.
 * `<ButtonLink render={<Link href="/docs" />}>Docs</ButtonLink>`.
 * Use it rather than putting buttonVariants() on a link yourself: it also wraps
 * bare text, which the icon padding needs.
 */
function ButtonLink({ className, variant, size, shape, render, children, ...props }: ButtonLinkProps) {
  useIconOnlyLabelWarning(size, props["aria-label"], props["aria-labelledby"])
  return useRender({
    defaultTagName: "a",
    render,
    props: {
      ...props,
      "data-slot": "button",
      "data-variant": variant ?? "default",
      "data-size": size ?? "default",
      "data-shape": shape ?? "default",
      className: cn(buttonVariants({ variant, size, shape }), className),
      children: wrapText(children),
    },
  })
}

export { Button, ButtonLink, buttonVariants }
