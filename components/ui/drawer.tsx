"use client"

import * as React from "react"
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer"

import { cn } from "@/lib/utils"

// A panel that slides in from an edge of the screen and leaves with a swipe: a
// bottom sheet on a phone, a side panel on a wide screen. shadcn's parts and names
// on Base UI Drawer, so pasted code works.
//
//   <Drawer>
//     <DrawerTrigger render={<Button variant="outline" />}>Open</DrawerTrigger>
//     <DrawerContent>
//       <DrawerHeader>
//         <DrawerTitle>Move goal</DrawerTitle>
//         <DrawerDescription>Set your daily activity goal.</DrawerDescription>
//       </DrawerHeader>
//       <DrawerFooter>
//         <Button>Save</Button>
//         <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
//       </DrawerFooter>
//     </DrawerContent>
//   </Drawer>
//
// A panel that needs no swipe is a Dialog placed at an edge; use Sheet for that.

// className may be a function of the state (Base UI's); cn() would drop it.
// Copied into each file, never added to lib/utils (a project installed earlier
// keeps its old utils, and an import of a new export would break it).
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

// Development only: a drawer with no name is announced as just "dialog". A child
// of the popup, so it mounts each time the popup opens; it finds the popup by an id.
function NameWarning({ id }: { id: string }) {
  React.useEffect(() => {
    // A frame later: Base UI wires the title's id after it mounts.
    const frame = requestAnimationFrame(() => {
      const node = document.querySelector(`[data-drawer="${id}"]`)
      if (!node) return
      const ids = node.getAttribute("aria-labelledby")?.split(/\s+/) ?? []
      const named =
        !!node.getAttribute("aria-label")?.trim() || ids.some((i) => document.getElementById(i)?.textContent?.trim())
      if (!named) {
        console.warn('DrawerContent: give it a DrawerTitle, so a screen reader can say what it is (className="sr-only" to hide it).')
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [id])
  return null
}

type SwipeDirection = NonNullable<DrawerPrimitive.Root.Props["swipeDirection"]>

type DrawerContextValue = {
  hasSnapPoints: boolean
  modal: DrawerPrimitive.Root.Props["modal"]
  showSwipeHandle: boolean
  swipeDirection: SwipeDirection
}

const DrawerContext = React.createContext<DrawerContextValue>({
  hasSnapPoints: false,
  modal: true,
  showSwipeHandle: false,
  swipeDirection: "down",
})

type DrawerProps<Payload = unknown> = DrawerPrimitive.Root.Props<Payload> & {
  /**
   * Draws a small bar on the drawer's swipe edge. On by default when the drawer
   * has snap points, where the bar is the sign that a drag makes it taller.
   */
  showSwipeHandle?: boolean
}

/**
 * `swipeDirection` is the edge the drawer leaves through, so also the edge it sits
 * on: "down" (the default) is a bottom sheet, "right" a panel on the right. The
 * sides are physical, as Base UI's: in a right-to-left app pass the other one.
 */
function Drawer<Payload>({ modal = true, showSwipeHandle, snapPoints, swipeDirection = "down", ...props }: DrawerProps<Payload>) {
  const hasSnapPoints = snapPoints != null && snapPoints.length > 0
  const handle = showSwipeHandle ?? hasSnapPoints
  const value = React.useMemo(
    () => ({ hasSnapPoints, modal, showSwipeHandle: handle, swipeDirection }),
    [hasSnapPoints, modal, handle, swipeDirection],
  )
  return (
    <DrawerContext.Provider value={value}>
      <DrawerPrimitive.Root data-slot="drawer" modal={modal} snapPoints={snapPoints} swipeDirection={swipeDirection} {...props} />
    </DrawerContext.Provider>
  )
}

/** Links a trigger anywhere on the page to a drawer: `<DrawerTrigger handle={…}>`, `<Drawer handle={…}>`. */
const createDrawerHandle = DrawerPrimitive.createHandle

// Unstyled: pass the control it should look like through render (a Button).
// data-slot only on its own button: on a rendered component it would replace that
// component's slot.
function DrawerTrigger<Payload>(props: DrawerPrimitive.Trigger.Props<Payload>) {
  const slot = props.render ? {} : { "data-slot": "drawer-trigger" }
  return <DrawerPrimitive.Trigger {...slot} {...props} />
}

function DrawerPortal(props: DrawerPrimitive.Portal.Props) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />
}

/** Closes the drawer. Unstyled too: `<DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>`. */
function DrawerClose(props: DrawerPrimitive.Close.Props) {
  const slot = props.render ? {} : { "data-slot": "drawer-close" }
  return <DrawerPrimitive.Close {...slot} {...props} />
}

/**
 * Covers the page while the drawer is open: Dialog's backdrop (black at 20%, 70%
 * on dark, no blur). It fades as a swipe takes the drawer away, and with snap points
 * never below half, since the drawer is still open at its lowest point.
 */
function DrawerOverlay({ className, ...props }: DrawerPrimitive.Backdrop.Props) {
  return (
    <DrawerPrimitive.Backdrop
      data-slot="drawer-overlay"
      className={mergeClassName(
        cn(
          "fixed inset-0 z-50 min-h-dvh bg-black/20 select-none dark:bg-black/70",
          "opacity-[max(var(--drawer-overlay-min-opacity,0),calc(1-var(--drawer-swipe-progress)))] data-snap-points:[--drawer-overlay-min-opacity:0.5]",
          "transition-opacity duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
          "data-starting-style:opacity-0 data-ending-style:pointer-events-none data-ending-style:opacity-0",
          // A faster swipe ends in a shorter fade; while the finger moves there is none.
          "data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-swiping:duration-0",
          // iOS Safari: a fixed backdrop leaves a gap under the collapsing toolbar.
          "supports-[-webkit-touch-callout:none]:absolute",
        ),
        className,
      )}
      {...props}
    />
  )
}

/** The bar on a drawer's swipe edge. Decoration: the whole drawer takes the swipe. */
function DrawerSwipeHandle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-swipe-handle"
      aria-hidden="true"
      className={cn(
        "relative z-10 flex shrink-0 cursor-grab active:cursor-grabbing",
        "after:block after:shrink-0 after:rounded-full after:bg-foreground/20 forced-colors:after:bg-[CanvasText]",
        // Along the edge the drawer leaves through: above the content of a bottom
        // sheet, below a top one, beside a side panel.
        "group-data-[swipe-axis=y]/drawer-popup:h-3 group-data-[swipe-axis=y]/drawer-popup:w-full group-data-[swipe-axis=y]/drawer-popup:justify-center group-data-[swipe-axis=y]/drawer-popup:after:h-1 group-data-[swipe-axis=y]/drawer-popup:after:w-10",
        "group-data-[swipe-direction=down]/drawer-popup:items-end group-data-[swipe-direction=up]/drawer-popup:order-last group-data-[swipe-direction=up]/drawer-popup:items-start",
        "group-data-[swipe-axis=x]/drawer-popup:h-full group-data-[swipe-axis=x]/drawer-popup:w-3 group-data-[swipe-axis=x]/drawer-popup:items-center group-data-[swipe-axis=x]/drawer-popup:after:h-10 group-data-[swipe-axis=x]/drawer-popup:after:w-1",
        "group-data-[swipe-direction=left]/drawer-popup:order-last group-data-[swipe-direction=left]/drawer-popup:justify-start group-data-[swipe-direction=right]/drawer-popup:justify-end",
        // Behind a nested drawer the bar fades with the rest of the content.
        "transition-opacity duration-200 group-data-nested-drawer-open/drawer-popup:opacity-0 group-data-nested-drawer-swiping/drawer-popup:opacity-100",
        className,
      )}
      {...props}
    />
  )
}

const popupClassName = cn(
  "group/drawer-popup pointer-events-auto fixed z-50 m-(--drawer-inset,0px) flex min-h-0 flex-col outline-none select-none",
  "h-(--drawer-content-height) max-h-(--drawer-content-max-height,none) w-(--drawer-content-width,auto)",
  // Dialog's surface: --popover, a hairline and the dialog shadow.
  "bg-popover font-sans text-body-sm text-popover-foreground shadow-(--dialog-shadow) ring-1 ring-hairline",
  "[--avatar-cutout:var(--color-popover)] forced-colors:border forced-colors:border-[CanvasText]",
  // The slide follows the finger: Base UI writes the swipe into the variables below.
  "transform-[translate3d(var(--translate-x,0px),var(--translate-y,0px),0)_scale(var(--stack-scale))] will-change-transform [interpolate-size:allow-keywords]",
  "transition-[transform,height,opacity,filter] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
  "data-starting-style:transform-(--closed-transform) data-ending-style:transform-(--closed-transform) data-ending-style:opacity-[0.9999]",
  "data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-swiping:duration-0 data-ending-style:data-swiping:duration-[calc(var(--drawer-swipe-strength)*400ms)]",
  "data-nested-drawer-swiping:duration-0 data-ending-style:data-nested-drawer-swiping:duration-[calc(var(--drawer-swipe-strength)*400ms)]",
  // A drawer over this one: this one steps back 5% a level, 16 of it showing, and dims.
  "data-nested-drawer-open:overflow-hidden data-nested-drawer-open:brightness-95 dark:data-nested-drawer-open:brightness-75",
  "[--bleed:3rem] [--peek:1rem] [--stack-step:0.05] [--stack-height:var(--drawer-frontmost-height,var(--drawer-height,0px))]",
  "[--stack-progress:clamp(0,var(--drawer-swipe-progress),1)] [--stack-peek-offset:max(0px,calc((var(--nested-drawers)-var(--stack-progress))*var(--peek)))]",
  "[--stack-scale-base:max(0,calc(1-(var(--nested-drawers)*var(--stack-step))))] [--stack-scale:clamp(0,calc(var(--stack-scale-base)+(var(--stack-step)*var(--stack-progress))),1)] [--stack-shrink:calc(1-var(--stack-scale))]",
  // Pulled past its resting place, the drawer shows a strip of its own fill, never the page.
  "after:pointer-events-none after:absolute after:bg-(--drawer-bleed-background,var(--color-popover))",
  "data-[swipe-axis=y]:after:inset-x-0 data-[swipe-axis=y]:after:h-(--bleed) data-[swipe-axis=x]:after:inset-y-0 data-[swipe-axis=x]:after:w-(--bleed)",
  "data-[swipe-direction=down]:after:top-full data-[swipe-direction=up]:after:bottom-full data-[swipe-direction=left]:after:right-full data-[swipe-direction=right]:after:left-full",
  // Size. Top and bottom: as tall as the content, 96 short of the screen at most
  // (the whole screen with snap points). Sides: three quarters of a phone, 384 from sm up.
  "[--drawer-content-height:var(--drawer-height,auto)] data-[swipe-axis=y]:[--drawer-content-max-height:calc(100dvh-6rem)] data-[swipe-axis=y]:data-snap-points:[--drawer-content-height:100dvh]",
  "data-[swipe-axis=x]:[--drawer-content-width:75%] data-[swipe-axis=x]:sm:[--drawer-content-width:24rem]",
  "data-[swipe-axis=y]:inset-x-0 data-[swipe-axis=y]:data-nested-drawer-open:h-(--stack-height) data-[swipe-axis=x]:inset-y-0 data-[swipe-axis=x]:flex-row",
  // The edge it sits on, with 16 corners on the open side (Dialog's radius).
  "data-[swipe-direction=down]:bottom-0 data-[swipe-direction=down]:origin-bottom data-[swipe-direction=down]:rounded-t-2xl",
  "data-[swipe-direction=down]:[--closed-transform:translate3d(0,calc(100%+var(--drawer-inset,0px)+2px),0)]",
  "data-[swipe-direction=down]:[--translate-y:calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y)-var(--stack-peek-offset)-(var(--stack-shrink)*var(--stack-height)))]",
  "data-[swipe-direction=up]:top-0 data-[swipe-direction=up]:origin-top data-[swipe-direction=up]:rounded-b-2xl",
  "data-[swipe-direction=up]:[--closed-transform:translate3d(0,calc(-100%-var(--drawer-inset,0px)-2px),0)]",
  "data-[swipe-direction=up]:[--translate-y:calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y)+var(--stack-peek-offset)+(var(--stack-shrink)*var(--stack-height)))]",
  // Left and right are sides of the screen, the same in both text directions.
  "data-[swipe-direction=left]:left-0 data-[swipe-direction=left]:origin-left data-[swipe-direction=left]:rounded-r-2xl",
  "data-[swipe-direction=left]:[--closed-transform:translate3d(calc(-100%-var(--drawer-inset,0px)-2px),0,0)]",
  "data-[swipe-direction=left]:[--translate-x:calc(var(--drawer-swipe-movement-x)+var(--stack-peek-offset)+(var(--stack-shrink)*100%))]",
  "data-[swipe-direction=right]:right-0 data-[swipe-direction=right]:origin-right data-[swipe-direction=right]:rounded-l-2xl",
  "data-[swipe-direction=right]:[--closed-transform:translate3d(calc(100%+var(--drawer-inset,0px)+2px),0,0)]",
  "data-[swipe-direction=right]:[--translate-x:calc(var(--drawer-swipe-movement-x)-var(--stack-peek-offset)-(var(--stack-shrink)*100%))]",
)

/**
 * The drawer itself, with its backdrop, in a portal. Focus moves inside when it
 * opens and returns to the trigger when it closes. `className` sizes it: `h-*` and
 * `max-h-*` for a top or bottom drawer, `w-*` for a side one.
 *
 * Put a DrawerClose inside (a Cancel button): a swipe and Escape are not enough
 * for someone on a screen reader or a switch.
 */
function DrawerContent({ className, children, ...props }: DrawerPrimitive.Popup.Props) {
  const { hasSnapPoints, modal, showSwipeHandle, swipeDirection } = React.useContext(DrawerContext)
  const swipeAxis = swipeDirection === "down" || swipeDirection === "up" ? "y" : "x"
  const nameCheck = React.useId()

  return (
    <DrawerPortal>
      {/* A drawer that leaves the page usable (modal={false}, "trap-focus") must not cover it. */}
      {modal === true ? <DrawerOverlay data-snap-points={hasSnapPoints ? "" : undefined} /> : null}
      <DrawerPrimitive.Viewport
        data-slot="drawer-viewport"
        data-modal={modal}
        className="pointer-events-none fixed inset-0 z-50 select-none data-[modal=true]:pointer-events-auto"
      >
        <DrawerPrimitive.Popup
          data-slot="drawer-popup"
          data-drawer={nameCheck}
          data-swipe-axis={swipeAxis}
          data-snap-points={hasSnapPoints ? "" : undefined}
          className={mergeClassName(popupClassName, className)}
          {...props}
        >
          {showSwipeHandle ? <DrawerSwipeHandle /> : null}
          <DrawerPrimitive.Content
            data-slot="drawer-content"
            className={cn(
              "flex min-h-0 flex-1 flex-col overflow-hidden overscroll-contain rounded-[inherit] select-text",
              "transition-opacity duration-300 ease-[cubic-bezier(0.45,1.005,0,1.005)] motion-reduce:transition-none",
              "group-data-nested-drawer-open/drawer-popup:opacity-0 group-data-nested-drawer-swiping/drawer-popup:opacity-100 group-data-swiping/drawer-popup:select-none",
            )}
          >
            {children}
          </DrawerPrimitive.Content>
          {process.env.NODE_ENV !== "production" ? <NameWarning id={nameCheck} /> : null}
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPortal>
  )
}

/** The title and the description, 16 from the edges. Centred in a top or bottom drawer on a phone, at the start from md up. */
function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex shrink-0 flex-col gap-1 p-4 pb-0 group-data-[swipe-axis=y]/drawer-popup:text-center md:group-data-[swipe-axis=y]/drawer-popup:text-start",
        className,
      )}
      {...props}
    />
  )
}

/** Actions at the end of the drawer, stacked and full width, the primary one first. */
function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="drawer-footer" className={cn("mt-auto flex shrink-0 flex-col gap-2 p-4", className)} {...props} />
}

function DrawerTitle({ className, ...props }: DrawerPrimitive.Title.Props) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={mergeClassName("text-h6 font-semibold text-popover-foreground", className)}
      {...props}
    />
  )
}

function DrawerDescription({ className, ...props }: DrawerPrimitive.Description.Props) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={mergeClassName(
        "text-body-sm text-balance text-muted-foreground [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground",
        className,
      )}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerSwipeHandle,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
  createDrawerHandle,
}
export type { DrawerProps }
