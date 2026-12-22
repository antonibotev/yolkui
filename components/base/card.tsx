import * as React from "react"
import { useRender } from "@base-ui/react/use-render"

import { cn } from "@/lib/utils"

// A card is a container, not a control: no hover, no focus, no role. It sets the
// edge and the spacing; what sits inside keeps its own style.
//
// shadcn's parts, names, data-slots and `size` (default · sm), so pasted code
// works. One spacing value, --card-spacing, pads every part, so header, content
// and footer share one edge: 16 at both sizes (sm differs by type and button size).

interface CardProps extends useRender.ComponentProps<"div"> {
  size?: "default" | "sm"
}

/**
 * A surface for one thing. A div by default; `render` makes it something else,
 * e.g. `<Card render={<article />}>` or `<Card render={<li />}>` in a list.
 */
function Card({ className, size = "default", render, ...props }: CardProps) {
  return useRender({
    defaultTagName: "div",
    render,
    props: {
      ...props,
      "data-slot": "card",
      "data-size": size,
      className: cn(
        "group/card flex flex-col yk-card",
        "yk-card-values",
        // A word too long for the line (a URL, an id) breaks instead of running
        // past the edge, where the clip would hide it. break-word, not anywhere:
        // it never changes min-content, so buttons and badges keep their width.
        "yk-card-surface wrap-break-word",
        // Avatars cut their group overlap, badge and count out with a ring in
        // --avatar-cutout (default --background). In dark mode the card is a step
        // lighter than the page, so the ring showed as a dark halo: the card sets
        // its own colour.
        "yk-card-cutout",
        // The edge is a 1px --hairline ring and no shadow, the same line as the
        // avatar photo. Forced colors drop box-shadows, so a system-colour border
        // keeps the edge there, as on Badge and Input.
        "yk-card-edge forced-colors:border forced-colors:border-[CanvasText]",
        // Anything that runs to the edge (an image, a video, edge-to-edge content
        // with -mx-(--card-spacing)) is cut to the rounded
        // corners. `clip`, not `hidden`: it clips the same but never makes the card
        // a scroll container. Content sits 24px in, so a focus outline inside
        // never reaches the edge. `clip` keeps a grid or flex item's automatic
        // minimum width (hidden drops it), so wide content (a long code line, a
        // table) pushed the card out of its column: min-w-0 lets it shrink, as
        // shadcn's overflow-hidden does.
        "min-w-0 overflow-clip",
        // Media at an end runs to the edge, so that end loses its padding. Direct
        // children only, so a card nested inside never matches.
        "yk-card-media",
        className,
      ),
    },
  })
}

/**
 * Title and description, with an optional CardAction at the end. The grid puts
 * the action in its own column beside both lines.
 */
function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        // No @container (shadcn has @container/card-header): a size container
        // contributes no width of its own, so a card sized by its content (w-fit,
        // a flex row with no width) shrank to its footer and wrapped the title
        // word by word. Put @container on the card or the content when needed.
        "grid auto-rows-min items-start yk-card-header",
        // minmax(0, 1fr), not 1fr (minmax(auto, 1fr)): a long word in the title
        // or description would widen the column past the card instead of wrapping.
        "grid-cols-[minmax(0,1fr)] has-[>[data-slot=card-action]]:grid-cols-[minmax(0,1fr)_auto] has-[>[data-slot=card-description]]:grid-rows-[auto_auto]",
        // A header drawn with a bottom border keeps the spacing below its line.
        "yk-card-header-space",
        className,
      )}
      {...props}
    />
  )
}

/**
 * The card's name: 16/600, 14 at sm. A div by default, because the heading level
 * belongs to the page: `<CardTitle render={<h2 />}>`.
 */
function CardTitle({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    render,
    props: {
      ...props,
      "data-slot": "card-title",
      className: cn("yk-card-title", className),
    },
  })
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn(
        "yk-card-description",
        className,
      )}
      {...props}
    />
  )
}

/**
 * A button, link or badge at the header's end, beside the title and description.
 * `row-span-full` (1 / -1) spans the header's explicit rows: both lines when a
 * description is there, only the title's when not. `row-span-2` made an empty
 * second row in a header with no description, and its gap added 4px below.
 */
function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("col-start-2 row-span-full self-start justify-self-end", className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("yk-card-content", className)} {...props} />
}

/**
 * Actions and secondary text at the bottom. No fill and no line by default: it is a part like the others, set apart only by the
 * card's gap, with the card's own padding below it. `className="border-t"` adds a
 * line, with the card's spacing on both sides of it.
 */
function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        // Wraps: buttons that don't fit go to the next line instead of past the
        // clipped edge, where they could not be seen or clicked.
        // mt-auto: a card stretched by its row (a grid of cards) keeps the footer
        // at the bottom, so footers line up and no strip of card shows below it.
        // justify-end: actions sit at the end, the secondary first and the primary
        // last, as on the web at large (Apple, Material dialogs, Atlassian, Polaris,
        // Fluent web). shadcn starts them at the start; a footer that wants that, or
        // text beside a button, sets justify-start or justify-between.
        "mt-auto flex flex-wrap items-center justify-end yk-card-footer",
        // Optional line, as on CardHeader: a footer drawn with border-t keeps the
        // spacing above its actions, below the line.
        "yk-card-footer-space",
        className,
      )}
      {...props}
    />
  )
}

export { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter }
export type { CardProps }
