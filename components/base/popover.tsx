"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { useDirection } from "@base-ui/react/direction-provider"

import { cn } from "@/lib/utils"

// A small panel that opens from a button and holds anything: a short form, settings,
// a Calendar. It opens on a click (not on hover, as a tooltip) and the page stays
// usable around it (not modal, as a dialog). shadcn's parts and names on Base UI
// Popover, so pasted code works. 16 inside as Card, no arrow, no × by default.
//
//   <Popover>
//     <PopoverTrigger render={<Button variant="outline" />}>Dimensions</PopoverTrigger>
//     <PopoverContent>
//       <PopoverHeader>
//         <PopoverTitle>Dimensions</PopoverTitle>
//         <PopoverDescription>Set the size of the layer.</PopoverDescription>
//       </PopoverHeader>
//       …
//     </PopoverContent>
//   </Popover>

// className may be a function of the state (Base UI's); cn() would drop it.
// Copied into each file, never added to lib/utils (a project installed earlier
// keeps its old utils, and an import of a new export would break it).
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

// Development only, checked once the popup has opened (a child of it, so it runs on
// each opening; it finds the popup by an id):
// - Its name. The popup is a dialog to a screen reader, and one with no name is
//   announced as just "dialog". Base UI does not warn. An aria-label, or an
//   aria-labelledby that points at text (PopoverTitle). Dialog's, copied.
// - A modal popover's way out. Base UI traps focus in a modal (or "trap-focus")
//   popover only when a Popover.Close is inside it, and asks for one so touch
//   screen-reader users can leave; without it the trap silently does nothing.
function DevChecks({ id, modal }: { id: string; modal: PopoverPrimitive.Root.Props["modal"] }) {
  React.useEffect(() => {
    // A frame later: Base UI wires the title's id after it mounts.
    const frame = requestAnimationFrame(() => {
      const node = document.querySelector(`[data-popover="${id}"]`)
      if (!node) return
      const ids = node.getAttribute("aria-labelledby")?.split(/\s+/) ?? []
      const named =
        !!node.getAttribute("aria-label")?.trim() || ids.some((i) => document.getElementById(i)?.textContent?.trim())
      if (!named) {
        console.warn(
          'PopoverContent: give it a PopoverTitle or an aria-label (aria-label="Choose a date"), so a screen reader can say what it is.',
        )
      }
      if (modal && !node.querySelector("[data-popover-close]")) {
        console.warn(
          'Popover: a modal popover needs a PopoverClose inside it, or Base UI does not keep focus in it. It can be visually hidden (className="sr-only").',
        )
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [id, modal])
  return null
}

// The root's modal, for the check above (the content is in a portal).
const ModalContext = React.createContext<PopoverPrimitive.Root.Props["modal"]>(false)

function Popover<Payload>(props: PopoverPrimitive.Root.Props<Payload>) {
  return (
    <ModalContext.Provider value={props.modal ?? false}>
      <PopoverPrimitive.Root {...props} />
    </ModalContext.Provider>
  )
}

/** One popover opened from several triggers, each passing its own payload (Base UI's handle). */
const createPopoverHandle = PopoverPrimitive.createHandle

// Unstyled: pass the look through render (`render={<Button variant="outline" />}`).
// Base UI gives it aria-haspopup and aria-expanded, which Button reads to stay lit
// while the popover is open. data-slot only on its own button: on a rendered
// component it would replace that component's slot. The key is left out, not
// undefined, which would still overwrite it (Tooltip's lesson).
function PopoverTrigger<Payload>(props: PopoverPrimitive.Trigger.Props<Payload>) {
  const slot = props.render ? {} : { "data-slot": "popover-trigger" }
  return <PopoverPrimitive.Trigger {...slot} {...props} />
}

// Closes the popover; unstyled, as the trigger (`render={<Button variant="ghost" />}`).
// There is no × by default (as shadcn's): Escape, a click outside and
// the trigger close it. A popover that needs a visible way out adds one; a modal
// popover needs one (it may be sr-only). data-popover-close marks it for that check
// whatever it renders as.
function PopoverClose(props: PopoverPrimitive.Close.Props) {
  const slot = props.render ? {} : { "data-slot": "popover-close" }
  return <PopoverPrimitive.Close data-popover-close="" {...slot} {...props} />
}

const popupClassName = cn(
  // 288 wide (shadcn's w-72), never wider or taller than the room the viewport
  // leaves; a taller one scrolls inside, never the page.
  "flex yk-popover-popup overflow-y-auto overscroll-contain",
  "yk-popover-popup-surface",
  // A word too long for the line breaks instead of running out (Card's).
  "wrap-break-word",
  // Opens with a 150ms fade and scale from 95%, from the trigger, as every popup of ours.
  "origin-(--transform-origin) yk-popover-popup-motion",
  "yk-popover-popup-closed",
  "motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:scale-100",
  // While it closes it stops scrolling, so a drawn scrollbar (Windows) never shrinks with it.
  "data-closed:overflow-hidden",
  // Focused itself only when nothing inside can take focus; no outline then.
  "outline-none forced-colors:border forced-colors:border-[CanvasText]",
)

type PopoverContentProps = PopoverPrimitive.Popup.Props &
  Pick<PopoverPrimitive.Positioner.Props, "side" | "sideOffset" | "align" | "alignOffset" | "collisionPadding" | "anchor">

/**
 * The panel, in a portal: 6 below its trigger and centred on it (Base UI's and
 * shadcn's alignment), flipping when there is no room. Focus moves to the first
 * control inside and returns to the trigger when it closes.
 */
function PopoverContent({
  className,
  children,
  side = "bottom",
  sideOffset = 6,
  align = "center",
  alignOffset = 0,
  collisionPadding = 8,
  anchor,
  ...props
}: PopoverContentProps) {
  const nameCheck = React.useId()
  const modal = React.useContext(ModalContext)
  // Floating UI reads start and end from the positioner's own computed direction,
  // and the positioner is portaled into <body>: inside an RTL part of an LTR page
  // align="start" lined up with the trigger's left edge.
  // DirectionProvider's direction goes on it, so start is the right edge there.
  const direction = useDirection()
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        {...(anchor ? { anchor } : {})}
        {...(direction === "rtl" ? { dir: "rtl" } : {})}
        className="isolate z-50 outline-none"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          data-popover={nameCheck}
          className={mergeClassName(popupClassName, className)}
          {...props}
        >
          {children}
          {process.env.NODE_ENV !== "production" ? <DevChecks id={nameCheck} modal={modal} /> : null}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="popover-header" className={cn("flex flex-col yk-popover-header", className)} {...props} />
}

/** 14/600. An h2 by default (Base UI); the popover is named by it. */
function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={mergeClassName("yk-popover-title", className)}
      {...props}
    />
  )
}

/** 14, muted. The popover is described by it. */
function PopoverDescription({ className, ...props }: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={mergeClassName(
        "yk-popover-description",
        className,
      )}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  createPopoverHandle,
}
export type { PopoverContentProps }
