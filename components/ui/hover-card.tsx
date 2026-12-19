"use client"

import * as React from "react"
import { PreviewCard as PreviewCardPrimitive } from "@base-ui/react/preview-card"
import { useDirection } from "@base-ui/react/direction-provider"

import { cn } from "@/lib/utils"

// A preview of where a link goes, shown while the pointer rests on the link: a
// profile behind a name, a page behind a title. shadcn's parts and names on Base
// UI Preview Card, so pasted code works.
//
//   <HoverCard>
//     <HoverCardTrigger href="/people/ada">@ada</HoverCardTrigger>
//     <HoverCardContent>Ada Lovelace, joined in March.</HoverCardContent>
//   </HoverCard>
//
// The card is an extra for a pointer: touch, the keyboard and a screen reader get
// the link alone, so everything in the card must also be on the page it leads to.

// className may be a function of the state (Base UI's); cn() would drop it.
// Copied into each file, never added to lib/utils (a project installed earlier
// keeps its old utils, and an import of a new export would break it).
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

function HoverCard<Payload>(props: PreviewCardPrimitive.Root.Props<Payload>) {
  return <PreviewCardPrimitive.Root data-slot="hover-card" {...props} />
}

/** Links a trigger anywhere on the page to a hover card: `<HoverCardTrigger handle={…}>`, `<HoverCard handle={…}>`. */
const createHoverCardHandle = PreviewCardPrimitive.createHandle

/**
 * The link. It is an `<a>`, so give it an `href`. The card opens 600ms after the
 * pointer arrives and closes 300ms after it leaves; `delay` and `closeDelay`
 * change that. Unstyled: it looks like the links around it.
 */
function HoverCardTrigger<Payload>(props: PreviewCardPrimitive.Trigger.Props<Payload>) {
  const slot = props.render ? {} : { "data-slot": "hover-card-trigger" }
  return <PreviewCardPrimitive.Trigger {...slot} {...props} />
}

type HoverCardContentProps = PreviewCardPrimitive.Popup.Props &
  Pick<PreviewCardPrimitive.Positioner.Props, "side" | "sideOffset" | "align" | "alignOffset" | "collisionPadding">

/**
 * The card, in a portal: Popover's surface, 256 wide, 6 below the link and
 * centred on it, flipping when there is no room.
 */
function HoverCardContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "center",
  alignOffset = 0,
  collisionPadding = 8,
  ...props
}: HoverCardContentProps) {
  // Floating UI reads start and end from the positioner's own computed direction,
  // and the positioner is portaled into <body>. DirectionProvider's direction goes
  // on it, so align="start" is the right edge inside a right-to-left part of a page.
  const direction = useDirection()
  return (
    <PreviewCardPrimitive.Portal data-slot="hover-card-portal">
      <PreviewCardPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        {...(direction === "rtl" ? { dir: "rtl" } : {})}
        className="isolate z-50"
      >
        <PreviewCardPrimitive.Popup
          data-slot="hover-card-content"
          className={mergeClassName(
            cn(
              // Never wider than the room the viewport leaves.
              "w-64 max-w-(--available-width)",
              // The popup surface every menu has: the trigger's radius, --popover, a hairline, the popover shadow.
              "rounded-lg bg-popover p-4 font-sans text-body-sm text-popover-foreground",
              "shadow-(--popover-shadow) ring-1 ring-hairline",
              // On dark --accent barely shows on --popover; the popup points it at --muted, as every popup of ours.
              "dark:[--accent:var(--muted)]",
              // A surface with its own fill sets the avatar cutout.
              "[--avatar-cutout:var(--color-popover)]",
              "wrap-break-word",
              // Opens with a 150ms fade and scale from 95%, from the link, as every popup of ours.
              "origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out",
              "data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
              "motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:scale-100",
              "outline-none forced-colors:border forced-colors:border-[CanvasText]",
            ),
            className,
          )}
          {...props}
        />
      </PreviewCardPrimitive.Positioner>
    </PreviewCardPrimitive.Portal>
  )
}

export { HoverCard, HoverCardTrigger, HoverCardContent, createHoverCardHandle }
export type { HoverCardContentProps }
