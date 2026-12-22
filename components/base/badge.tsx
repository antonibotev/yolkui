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
    "inline-flex max-w-full shrink-0 items-center justify-center overflow-hidden yk-badge whitespace-nowrap",
    "yk-badge-surface",
    // Icons are 12px beside the 12px label, as Button's xs drops to 14px; an icon
    // that sets its own size-* keeps it. The same rule as Button.
    "yk-badge-icon [&>svg]:shrink-0 [&>svg]:pointer-events-none",
    // Forced colors (Windows High Contrast) drop the fill and the ring, which is a
    // box-shadow, so the badge read as plain text. A system-colour border gives it
    // back its edge, as on Button and Input.
    "forced-colors:border forced-colors:border-[CanvasText]",
    // As a link or button: Button's focus outline, instant, and a pointer.
    "[:is(a,button)&]:cursor-pointer outline-none",
    "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    "yk-badge-motion",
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
          "yk-badge-tone-neutral",
        ],
        brand: [
          "yk-badge-tone-brand",
        ],
        accent: [
          "yk-badge-tone-accent",
        ],
        success: [
          "yk-badge-tone-success",
        ],
        info: [
          "yk-badge-tone-info",
        ],
        warning: [
          "yk-badge-tone-warning",
        ],
        destructive: [
          "yk-badge-tone-destructive",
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
          "yk-badge-emphasis-solid",
        ],
        // Subtle rings use the tone's own text colour at 7% (10% on dark): a
        // same-hue edge, quieter than any neutral line.
        subtle: [
          "yk-badge-emphasis-subtle",
        ],
        dot: [
          "yk-badge-emphasis-dot",
        ],
        // shadcn's outline: no fill, the tone's subtle text on whatever is behind.
        outline: [
          "yk-badge-emphasis-outline",
        ],
      },
      size: {
        // The side holding a dot or an icon sits 1px tighter: both read lighter than
        // text, as Button's icon side does.
        sm: "yk-badge-size-sm",
        default: "yk-badge-size-default",
        // Counts are mono and tabular so 3 and 12 keep the same pill.
        count: "yk-badge-size-count tabular-nums",
      },
      shape: {
        default: "",
        pill: "yk-badge-shape-pill",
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
              className="yk-badge-dot forced-colors:bg-[CanvasText] forced-colors:forced-color-adjust-none"
            />
          ) : null}
          {wrapText(children)}
        </>
      ),
    },
  })
}

export { Badge, badgeVariants }
