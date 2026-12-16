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
    "font-sans text-label whitespace-nowrap",
    // transition-colors minus outline-color: the focus outline appears at once, as on
    // Input; fading it in hid where focus had gone for 150ms.
    "transition-[color,background-color,border-color,text-decoration-color,fill,stroke] duration-150",
    // Icons never scale with the button: 16px at every size but xs, only the hit area
    // grows. That also shrinks an icon library's 24px default. An icon that sets its
    // own size-* keeps it: a size asked for on purpose is never overridden.
    "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] [&_svg]:shrink-0 [&_svg]:pointer-events-none",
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
        // No invalid ring: a 1px red line on near-black (or near-white in dark) barely
        // shows, so invalid relies on the red focus outline and the FieldError.
        default: [
          "aria-expanded:bg-primary-hover aria-expanded:text-primary-foreground bg-primary not-aria-disabled:hover:bg-primary-hover not-aria-disabled:active:bg-primary-active aria-invalid:inset-ring-0",
          "text-primary-foreground/85 not-aria-disabled:hover:text-primary-foreground not-aria-disabled:active:text-primary-foreground focus-visible:text-primary-foreground aria-disabled:text-primary-foreground",
        ],
        secondary: [
          "aria-expanded:bg-secondary-hover aria-expanded:text-secondary-foreground bg-secondary not-aria-disabled:hover:bg-secondary-hover not-aria-disabled:active:bg-secondary-active",
          "text-secondary-foreground/75 dark:text-secondary-foreground/85 not-aria-disabled:hover:text-secondary-foreground not-aria-disabled:active:text-secondary-foreground focus-visible:text-secondary-foreground aria-disabled:text-secondary-foreground",
        ],
        outline: [
          // Invalid recolours the border it already has instead of adding a ring inside it.
          "aria-expanded:bg-accent aria-expanded:text-foreground border border-outline-border bg-outline-fill not-aria-disabled:hover:bg-accent not-aria-disabled:active:bg-outline-fill-active aria-invalid:border-destructive aria-invalid:inset-ring-0",
          // Its own fill tokens (--outline-fill*): light is the page with --accent's hover,
          // dark no fill at rest (it shows the card or page under it) with secondary's
          // hover and press. It does not follow --soft. Edge --outline-border: gray-200 · 800/700.
          "text-foreground/75 dark:text-foreground/85 not-aria-disabled:hover:text-foreground not-aria-disabled:active:text-foreground focus-visible:text-foreground aria-disabled:text-foreground",
        ],
        soft: [
          "aria-expanded:bg-soft-hover aria-expanded:text-soft-foreground bg-soft shadow-soft not-aria-disabled:hover:bg-soft-hover not-aria-disabled:active:bg-soft-active",
          "text-soft-foreground/75 dark:text-soft-foreground/85 not-aria-disabled:hover:text-soft-foreground not-aria-disabled:active:text-soft-foreground focus-visible:text-soft-foreground aria-disabled:text-soft-foreground",
        ],
        ghost: [
          "not-aria-disabled:hover:bg-accent not-aria-disabled:active:bg-accent-active aria-expanded:bg-accent aria-expanded:text-foreground",
          "text-foreground/75 dark:text-foreground/85 not-aria-disabled:hover:text-foreground not-aria-disabled:active:text-foreground focus-visible:text-foreground aria-disabled:text-foreground",
        ],
        destructive: [
          "aria-expanded:bg-destructive-hover aria-expanded:text-destructive-foreground bg-destructive not-aria-disabled:hover:bg-destructive-hover not-aria-disabled:active:bg-destructive-active focus-visible:outline-destructive",
          "text-destructive-foreground/90 not-aria-disabled:hover:text-destructive-foreground not-aria-disabled:active:text-destructive-foreground focus-visible:text-destructive-foreground aria-disabled:text-destructive-foreground",
        ],
        accent: [
          "aria-expanded:bg-accent-primary-hover aria-expanded:text-accent-primary-foreground bg-accent-primary not-aria-disabled:hover:bg-accent-primary-hover not-aria-disabled:active:bg-accent-primary-active focus-visible:outline-accent-primary",
          "text-accent-primary-foreground/85 dark:text-accent-primary-foreground/95 not-aria-disabled:hover:text-accent-primary-foreground not-aria-disabled:active:text-accent-primary-foreground focus-visible:text-accent-primary-foreground aria-disabled:text-accent-primary-foreground",
        ],
        // The soft pair keeps the solid fill and adds soft's ring, edge and lift:
        // a dark outline on light, a light one on dark. Each has its own ring tokens.
        "accent-soft": [
          "aria-expanded:bg-accent-primary-hover aria-expanded:text-accent-primary-foreground bg-accent-primary shadow-accent-soft not-aria-disabled:hover:bg-accent-primary-hover not-aria-disabled:active:bg-accent-primary-active focus-visible:outline-accent-primary",
          "text-accent-primary-foreground/85 dark:text-accent-primary-foreground/95 not-aria-disabled:hover:text-accent-primary-foreground not-aria-disabled:active:text-accent-primary-foreground focus-visible:text-accent-primary-foreground aria-disabled:text-accent-primary-foreground",
        ],
        // Dark text on amber in both themes, so it fades to 75% in both.
        brand: [
          "aria-expanded:bg-brand-hover aria-expanded:text-brand-foreground bg-brand not-aria-disabled:hover:bg-brand-hover not-aria-disabled:active:bg-brand-active",
          "text-brand-foreground/75 not-aria-disabled:hover:text-brand-foreground not-aria-disabled:active:text-brand-foreground focus-visible:text-brand-foreground aria-disabled:text-brand-foreground",
        ],
        "brand-soft": [
          "aria-expanded:bg-brand-hover aria-expanded:text-brand-foreground bg-brand shadow-brand-soft not-aria-disabled:hover:bg-brand-hover not-aria-disabled:active:bg-brand-active",
          "text-brand-foreground/75 not-aria-disabled:hover:text-brand-foreground not-aria-disabled:active:text-brand-foreground focus-visible:text-brand-foreground aria-disabled:text-brand-foreground",
        ],
        link: [
          "underline underline-offset-4 not-aria-disabled:hover:no-underline",
          "text-foreground/75 dark:text-foreground/85 not-aria-disabled:hover:text-foreground not-aria-disabled:active:text-foreground focus-visible:text-foreground aria-disabled:text-foreground",
        ],
      },
      size: {
        // The padding shrinks on whichever side holds an icon — an icon reads
        // lighter than a text block, so equal padding looks unbalanced.
        // xs and sm take a 14px icon: a 16px glyph reads heavy beside a small label
        // (xs's 12px, sm's 14px). sm keeps its 14px label, gets 6 between the icon
        // and the text and 14 · 10 at the ends, so the smaller glyph sits apart from
        // the word and the label has room.
        // While loading the overlay is the last child, so a trailing icon is the svg
        // right before it.
        xs: "h-7 gap-1 text-label-sm [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571] px-2.5 has-[>svg:first-child]:ps-2 has-[>svg:last-child,>svg+[data-slot=spinner-overlay]:last-child]:pe-2",
        sm: "h-8 gap-1.5 [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571] px-3.5 has-[>svg:first-child]:ps-2.5 has-[>svg:last-child,>svg+[data-slot=spinner-overlay]:last-child]:pe-2.5",
        default: "h-9 gap-2 px-4 has-[>svg:first-child]:ps-3 has-[>svg:last-child,>svg+[data-slot=spinner-overlay]:last-child]:pe-3",
        lg: "h-10 gap-2.5 px-6 has-[>svg:first-child]:ps-4 has-[>svg:last-child,>svg+[data-slot=spinner-overlay]:last-child]:pe-4",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]",
        "icon-sm": "size-8 [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]",
        icon: "size-9",
        "icon-lg": "size-10",
      },
      // Pill rounds both ends fully; on an icon-only size it makes a circle.
      shape: {
        default: "rounded-lg",
        pill: "rounded-full",
      },
    },
    // xs (28) rounds a step less, 6 instead of 8: the same 8 on the smallest button
    // reads rounder than on the others.
    compoundVariants: [{ shape: "default", size: ["xs", "icon-xs"], className: "rounded-md" }],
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
