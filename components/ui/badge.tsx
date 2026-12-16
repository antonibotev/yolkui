import * as React from "react"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// A badge carries status: a span with no hover, focus or disabled state. Rendered
// as a link or a button (`render`, e.g. a tag that filters a list) it takes a
// hover fill and the focus outline; the CSS keys off the tag, so a plain badge
// never gains them.
const badgeVariants = cva(
  [
    // A long label never spills out: max-w-full keeps the badge inside its container
    // and the label (wrapped in a span, below) ends in an ellipsis.
    "inline-flex max-w-full shrink-0 items-center justify-center overflow-hidden rounded-md whitespace-nowrap",
    "font-sans text-caption font-medium",
    // Every badge has a 1px inset ring so the fill keeps an edge on any surface.
    "inset-ring",
    // Icons are 12px beside the 12px label, as Button's xs drops to 14px; an icon
    // that sets its own size-* keeps it. The same rule as Button.
    "[&>svg:not([class*='size-'])]:size-3 [&>svg:not([class*='size-'])]:[stroke-width:3] [&>svg]:shrink-0 [&>svg]:pointer-events-none",
    // Forced colors (Windows High Contrast) drop the fill and the ring, which is a
    // box-shadow, so the badge read as plain text. A system-colour border gives it
    // back its edge, as on Button and Input.
    "forced-colors:border forced-colors:border-[CanvasText]",
    // As a link or button: Button's focus outline, instant, and a pointer.
    "[:is(a,button)&]:cursor-pointer outline-none",
    "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    "[:is(a,button)&]:transition-[color,background-color] [:is(a,button)&]:duration-150",
    // A disabled badge button (or aria-disabled link) never lights on hover and
    // fades like Button, keeping pointer events so a tooltip can say why.
    "disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
  ],
  {
    variants: {
      // A tone only sets colour variables; emphasis decides which of them paint.
      // --tone-hover is the solid fill's hover, the token Button uses.
      // Adding a tone is one entry here, with no per-emphasis combinations.
      // Neutral borrows primary for solid, secondary for subtle and the muted text
      // colour for its dot; every other tone has its own solid and subtle pairs.
      tone: {
        neutral: [
          "[--tone-hover:var(--color-primary-hover)]",
          "[--tone:var(--color-primary)] [--tone-foreground:var(--color-primary-foreground)]",
          "[--tone-subtle:var(--color-secondary)] [--tone-subtle-foreground:var(--color-secondary-foreground)]",
          "[--tone-dot:var(--color-muted-foreground)]",
        ],
        brand: [
          "[--tone-hover:var(--color-brand-hover)]",
          "[--tone:var(--color-brand)] [--tone-foreground:var(--color-brand-foreground)]",
          "[--tone-subtle:var(--color-brand-subtle)] [--tone-subtle-foreground:var(--color-brand-subtle-foreground)]",
          "[--tone-dot:var(--color-brand)]",
        ],
        accent: [
          "[--tone-hover:var(--color-accent-primary-hover)]",
          "[--tone:var(--color-accent-primary)] [--tone-foreground:var(--color-accent-primary-foreground)]",
          "[--tone-subtle:var(--color-accent-subtle)] [--tone-subtle-foreground:var(--color-accent-subtle-foreground)]",
          "[--tone-dot:var(--color-accent-primary)]",
        ],
        success: [
          "[--tone-hover:var(--color-success-hover)]",
          "[--tone:var(--color-success)] [--tone-foreground:var(--color-success-foreground)]",
          "[--tone-subtle:var(--color-success-subtle)] [--tone-subtle-foreground:var(--color-success-subtle-foreground)]",
          "[--tone-dot:var(--color-success)]",
        ],
        info: [
          "[--tone-hover:var(--color-info-hover)]",
          "[--tone:var(--color-info)] [--tone-foreground:var(--color-info-foreground)]",
          "[--tone-subtle:var(--color-info-subtle)] [--tone-subtle-foreground:var(--color-info-subtle-foreground)]",
          "[--tone-dot:var(--color-info)]",
        ],
        warning: [
          "[--tone-hover:var(--color-warning-hover)]",
          "[--tone:var(--color-warning)] [--tone-foreground:var(--color-warning-foreground)]",
          "[--tone-subtle:var(--color-warning-subtle)] [--tone-subtle-foreground:var(--color-warning-subtle-foreground)]",
          "[--tone-dot:var(--color-warning)]",
        ],
        destructive: [
          "[--tone-hover:var(--color-destructive-hover)]",
          "[--tone:var(--color-destructive)] [--tone-foreground:var(--color-destructive-foreground)]",
          "[--tone-subtle:var(--color-destructive-subtle)] [--tone-subtle-foreground:var(--color-destructive-subtle-foreground)]",
          "[--tone-dot:var(--color-destructive)]",
        ],
      },
      // solid for one loud thing per screen, subtle for everything in a list, dot
      // when the chrome must stay quiet and only a 6px dot carries the colour.
      // Hover, as a link or button: solid takes the fill's hover token, the same
      // step Button uses, half a shade away from the text so contrast holds (moving
      // toward the text dropped it under 4.5:1). The light fills move 10% toward the
      // text, where they have room.
      emphasis: {
        solid: [
          "bg-(color:--tone) text-(color:--tone-foreground) inset-ring-hairline",
          "[:is(a,button)&]:not-disabled:not-aria-disabled:hover:bg-(color:--tone-hover)",
        ],
        // Subtle rings use the tone's own text colour at 7% (10% on dark): a
        // same-hue edge, quieter than any neutral line.
        subtle: [
          "bg-(color:--tone-subtle) text-(color:--tone-subtle-foreground)",
          "inset-ring-(color:--tone-subtle-foreground)/7 dark:inset-ring-(color:--tone-subtle-foreground)/10",
          "[:is(a,button)&]:not-disabled:not-aria-disabled:hover:bg-[color-mix(in_oklab,var(--tone-subtle),var(--tone-subtle-foreground)_10%)]",
        ],
        dot: [
          "bg-secondary text-secondary-foreground inset-ring-secondary-foreground/7 dark:inset-ring-secondary-foreground/10",
          "[:is(a,button)&]:not-disabled:not-aria-disabled:hover:bg-[color-mix(in_oklab,var(--color-secondary),var(--color-secondary-foreground)_10%)]",
        ],
        // shadcn's outline: no fill, the tone's subtle text on whatever is behind.
        outline: [
          "bg-transparent text-(color:--tone-subtle-foreground)",
          "inset-ring-(color:--tone-subtle-foreground)/20 dark:inset-ring-(color:--tone-subtle-foreground)/25",
          "[:is(a,button)&]:not-disabled:not-aria-disabled:hover:bg-(color:--tone-subtle-foreground)/8",
        ],
      },
      size: {
        // The side holding a dot or an icon sits 1px tighter: both read lighter than
        // text, as Button's icon side does.
        sm: "h-4.5 gap-1.25 px-1.5 has-[>[data-slot=badge-dot],>svg:first-child]:ps-1.25 has-[>svg:last-child]:pe-1.25",
        default: "h-5.5 gap-1.5 px-2 has-[>[data-slot=badge-dot],>svg:first-child]:ps-1.75 has-[>svg:last-child]:pe-1.75",
        // Counts are mono and tabular so 3 and 12 keep the same pill.
        count: "h-5 min-w-5 rounded-full px-1.5 font-mono tabular-nums",
      },
      shape: {
        default: "",
        pill: "rounded-full",
      },
    },
    defaultVariants: { tone: "neutral", emphasis: "subtle", size: "default", shape: "default" },
  },
)

// The padding rules key off `svg:first-child` / `svg:last-child`, and CSS only
// counts elements: a bare text node is invisible to them, so a badge with one
// leading icon would match both and tighten both sides. Wrapping text in a span
// makes the label a real element, and the span truncates a long one. Adjacent
// strings and numbers share one span, so `{count} new` keeps its spaces. The same
// helper as Button's, copied so a badge installs on its own.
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

// shadcn's variant names, so a badge pasted from shadcn code keeps its look. Each
// maps onto a tone and emphasis; tone and emphasis, when given, win.
const shadcnVariants = {
  default: { tone: "neutral", emphasis: "solid" },
  secondary: { tone: "neutral", emphasis: "subtle" },
  destructive: { tone: "destructive", emphasis: "solid" },
  outline: { tone: "neutral", emphasis: "outline" },
} as const

type BadgeVariants = VariantProps<typeof badgeVariants>

export interface BadgeProps extends useRender.ComponentProps<"span">, BadgeVariants {
  /** shadcn's API, for code pasted from it. Prefer `tone` and `emphasis`. */
  variant?: keyof typeof shadcnVariants
}

/**
 * Status in a word or two. A span by default; `render` makes it a link or a
 * button, e.g. `<Badge render={<a href="/tags/design" />}>Design</Badge>`, which
 * adds a hover fill and the focus outline.
 */
function Badge({ className, variant, tone, emphasis, size, shape, render, children, ...props }: BadgeProps) {
  const mapped = variant ? shadcnVariants[variant] : undefined
  const resolvedTone = tone ?? mapped?.tone
  const resolvedEmphasis = emphasis ?? mapped?.emphasis
  return useRender({
    defaultTagName: "span",
    render,
    props: {
      ...props,
      "data-slot": "badge",
      className: cn(badgeVariants({ tone: resolvedTone, emphasis: resolvedEmphasis, size, shape }), className),
      children: (
        <>
          {resolvedEmphasis === "dot" ? (
            // The dot reads --tone-dot from the badge, so it needs no tone of its own.
            // Forced colors would paint the dot's fill as the background and hide it;
            // it keeps the text colour there instead.
            <span
              data-slot="badge-dot"
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full bg-(color:--tone-dot) forced-colors:bg-[CanvasText] forced-colors:forced-color-adjust-none"
            />
          ) : null}
          {wrapText(children)}
        </>
      ),
    },
  })
}

export { Badge, badgeVariants }
