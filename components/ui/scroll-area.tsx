"use client"

import * as React from "react"
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area"

import { cn } from "@/lib/utils"

// A box that scrolls its content with the browser's own scrolling and draws its
// own thin scrollbar, the same on every system. shadcn's parts and names on Base
// UI Scroll Area, so pasted code works.
//
//   <ScrollArea aria-label="Tags" className="h-72 w-48 rounded-lg border">
//     <div className="p-4">…</div>
//   </ScrollArea>
//
// It draws the vertical scrollbar itself. For content wider than the box, add
// <ScrollBar orientation="horizontal" /> after the content.

// className may be a function of the state (Base UI's); cn() would drop it.
// Copied into each file, never added to lib/utils (a project installed earlier
// keeps its old utils, and an import of a new export would break it).
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

/** `hover`: the scrollbars show under the pointer, while scrolling and on keyboard focus. `always`: they stay. */
const ScrollbarsContext = React.createContext<"hover" | "always">("hover")

type ScrollAreaProps = ScrollAreaPrimitive.Root.Props & {
  /**
   * When the scrollbars show. `hover` (the default): under the pointer, while the
   * content scrolls and when the keyboard focuses the box, as on macOS. `always`:
   * they stay, the clearest sign that there is more.
   */
  scrollbars?: "hover" | "always"
  /**
   * Fades the content out at each edge that hides more of it, 40px at most. The
   * fade grows from nothing as the content leaves the edge.
   */
  fade?: boolean
}

/**
 * Give it a height (or a max height) and a name: `aria-label` or
 * `aria-labelledby` makes the scrolling box a named region, so a screen reader
 * says what the Tab stop is.
 */
function ScrollArea({
  className,
  children,
  scrollbars = "hover",
  fade = false,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: ScrollAreaProps) {
  const named = ariaLabel !== undefined || ariaLabelledBy !== undefined
  return (
    <ScrollbarsContext.Provider value={scrollbars}>
      <ScrollAreaPrimitive.Root data-slot="scroll-area" className={mergeClassName("relative", className)} {...props}>
        <ScrollAreaPrimitive.Viewport
          data-slot="scroll-area-viewport"
          // The root is presentation only, so the name goes on the box that takes focus.
          {...(named ? { role: "region", "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy } : {})}
          className={cn(
            "peer size-full overscroll-contain rounded-[inherit]",
            // Inside the edge: the box clips an outline drawn outside it.
            "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
            fade && [
              "[mask-composite:intersect] [mask-repeat:no-repeat]",
              "[mask-image:linear-gradient(to_bottom,transparent_0,black_min(40px,var(--scroll-area-overflow-y-start,0px)),black_calc(100%-min(40px,var(--scroll-area-overflow-y-end,0px))),transparent_100%),linear-gradient(to_right,transparent_0,black_min(40px,var(--scroll-area-overflow-x-start,0px)),black_calc(100%-min(40px,var(--scroll-area-overflow-x-end,0px))),transparent_100%)]",
              // Forced colors: no fade over system colours; the scrollbar says there is more.
              "forced-colors:[mask-image:none]",
            ],
          )}
        >
          {children}
        </ScrollAreaPrimitive.Viewport>
        <ScrollBar />
        <ScrollAreaPrimitive.Corner data-slot="scroll-area-corner" />
      </ScrollAreaPrimitive.Root>
    </ScrollbarsContext.Provider>
  )
}

/**
 * A scrollbar: a 10px lane with a 6px thumb. It sits over the content's edge and
 * takes no room, so nothing moves when it shows. It leaves the page when there is
 * nothing to scroll that way.
 */
function ScrollBar({ className, orientation = "vertical", ...props }: ScrollAreaPrimitive.Scrollbar.Props) {
  const scrollbars = React.useContext(ScrollbarsContext)
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={mergeClassName(
        cn(
          "z-10 flex touch-none p-0.5 select-none",
          "data-[orientation=vertical]:w-2.5 data-[orientation=horizontal]:h-2.5 data-[orientation=horizontal]:flex-col",
          scrollbars === "hover" && [
            // In at once, out after a short wait, so it does not flicker as the pointer crosses.
            "opacity-0 transition-opacity delay-300 duration-150 motion-reduce:transition-none",
            "data-hovering:opacity-100 data-hovering:delay-0 data-scrolling:opacity-100 data-scrolling:delay-0 data-scrolling:duration-0",
            "peer-focus-visible:opacity-100 peer-focus-visible:delay-0",
            // Forced colors: always there, as a system scrollbar is.
            "forced-colors:opacity-100",
          ],
        ),
        className,
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className={cn(
          "relative flex-1 rounded-full bg-foreground/30 hover:bg-foreground/50 active:bg-foreground/50",
          // A wider place to grab: the whole lane and 4px past it.
          "before:absolute before:-inset-1",
          "forced-colors:bg-[CanvasText]",
        )}
      />
    </ScrollAreaPrimitive.Scrollbar>
  )
}

export { ScrollArea, ScrollBar }
export type { ScrollAreaProps }
