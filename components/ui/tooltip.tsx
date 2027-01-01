"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { useDirection } from "@base-ui/react/direction-provider"
import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"

/**
 * A short text that describes a control, on hover and on keyboard focus. shadcn's
 * parts and names, on Base UI Tooltip.
 *
 * By default the text is the trigger's description (an icon-only button still needs
 * an aria-label); with type="label" it is the trigger's name instead. Base UI's
 * tooltip is visual only, so this is wired here: the popup stays mounted (hidden while
 * closed) and the trigger points at it with aria-describedby or aria-labelledby, so a
 * screen reader hears it on focus, before it shows.
 *
 * It opens on an inactive control too (aria-disabled keeps pointer events and focus),
 * which is how a disabled button explains itself. It does not open on a tap.
 */

interface TooltipContextValue {
  id: string
  type: "description" | "label"
}

const TooltipContext = React.createContext<TooltipContextValue | undefined>(undefined)
/** True inside a TooltipProvider, so a Tooltip adds its own only when there is none. */
const InProviderContext = React.createContext(false)

/**
 * Sets the delay for the tooltips inside it and groups them: one shows at a time,
 * and moving from one to the next switches at once. It opens with no delay, as
 * shadcn's (Base UI's default is 600ms); pass delay to
 * slow it down. Wrap a toolbar or the app.
 */
function TooltipProvider({ delay = 0, ...props }: TooltipPrimitive.Provider.Props) {
  return (
    <InProviderContext.Provider value={true}>
      <TooltipPrimitive.Provider data-slot="tooltip-provider" delay={delay} {...props} />
    </InProviderContext.Provider>
  )
}

type TooltipProps = TooltipPrimitive.Root.Props & {
  /**
   * description (default): the text adds to the trigger's own name (aria-describedby).
   * label: the text is the trigger's name (aria-labelledby), for an icon-only button,
   * which then needs no aria-label, so a reader never hears it twice (Primer's type).
   */
  type?: "description" | "label"
}

/** Works alone: with no TooltipProvider above, it carries its own. */
function Tooltip({ type = "description", ...props }: TooltipProps) {
  const id = React.useId()
  const inProvider = React.useContext(InProviderContext)
  const root = (
    <TooltipContext.Provider value={{ id, type }}>
      <TooltipPrimitive.Root data-slot="tooltip" {...props} />
    </TooltipContext.Provider>
  )
  return inProvider ? root : <TooltipProvider>{root}</TooltipProvider>
}

type AriaRefs = { "aria-describedby"?: string; "aria-labelledby"?: string }

function TooltipTrigger({
  "aria-describedby": describedBy,
  "aria-labelledby": labelledBy,
  render,
  ...props
}: TooltipPrimitive.Trigger.Props) {
  const tooltip = React.useContext(TooltipContext)
  // An id on the render element (<Button aria-describedby="hint" />) would replace
  // ours, so the two are joined on the element itself.
  const own = React.isValidElement<AriaRefs>(render) ? render.props : {}
  const join = (...ids: (string | undefined)[]) => ids.filter(Boolean).join(" ") || undefined
  const isLabel = tooltip?.type === "label"
  const aria: AriaRefs = {
    "aria-describedby": join(describedBy, own["aria-describedby"], isLabel ? undefined : tooltip?.id),
    "aria-labelledby": join(labelledBy, own["aria-labelledby"], isLabel ? tooltip?.id : undefined),
  }
  return (
    <TooltipPrimitive.Trigger
      // Only on its own button: a rendered component (a Button, a SegmentedControlItem)
      // keeps its own data-slot, which its styles and its parent's selectors read.
      // The key is left out, not undefined, which would still overwrite it.
      {...(render ? {} : { "data-slot": "tooltip-trigger" })}
      {...aria}
      render={React.isValidElement(render) ? React.cloneElement(render, aria as object) : render}
      {...props}
    />
  )
}

type TooltipContentProps = TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Positioner.Props, "side" | "sideOffset" | "align" | "alignOffset" | "collisionPadding"> & {
    /**
     * A keyboard shortcut shown after the text ("⌘B"), kept out of the trigger's name
     * and description. Give it to assistive technology as aria-keyshortcuts on the
     * trigger ("Meta+B").
     */
    shortcut?: React.ReactNode
  }

function TooltipContent({
  className,
  side = "top",
  sideOffset = 6,
  align = "center",
  alignOffset = 0,
  collisionPadding = 8,
  shortcut,
  children,
  ...props
}: TooltipContentProps) {
  const id = React.useContext(TooltipContext)?.id
  // Portaled into <body>: inside an RTL box on an LTR page the text read left to right
  // and align="start" took the trigger's left edge. DirectionProvider's direction goes
  // on the positioner, only for RTL, as every popup of ours.
  const rtl = useDirection() === "rtl" ? { dir: "rtl" as const } : {}
  return (
    // keepMounted: the hidden popup is the trigger's description (or name) while closed.
    <TooltipPrimitive.Portal keepMounted>
      <TooltipPrimitive.Positioner
        {...rtl}
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        className="z-50"
      >
        <TooltipPrimitive.Popup
          role="tooltip"
          data-slot="tooltip-content"
          className={cn(
            // Inverted: the page's text colour as the fill (dark in light, light in dark).
            // 320 at most, and never wider than the room the screen leaves (a phone).
            "max-w-[min(var(--container-xs),var(--available-width))] rounded-md bg-foreground px-2.5 py-1.5 text-caption text-pretty text-background",
            "origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out",
            "data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
            // Moving between grouped tooltips, or opened by focus: no fade.
            "data-instant:duration-0",
            "motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:scale-100",
            // Forced colors repaint the fill as Canvas: a border keeps the edge.
            "forced-colors:border forced-colors:border-[CanvasText]",
            className,
          )}
          {...props}
        >
          {/* The trigger points at this span, not the popup: a hidden node's whole
              subtree counts for a name, aria-hidden too, so the shortcut sits outside. */}
          <span id={id}>{children}</span>
          {shortcut ? (
            <span data-slot="tooltip-shortcut" className="inline-flex ms-2 -my-0.5 align-top">
              <Kbd dir="ltr">{shortcut}</Kbd>
            </span>
          ) : null}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger }
export type { TooltipContentProps, TooltipProps }
