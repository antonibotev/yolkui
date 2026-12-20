"use client"

import * as React from "react"
import * as ResizablePrimitive from "react-resizable-panels"

import { cn } from "@/lib/utils"

/**
 * Panels side by side (or stacked, with orientation="vertical") that share a box,
 * with a ResizableHandle between each two. The group always fills its parent: the
 * engine writes that size inline, so a height class on the group does nothing.
 * Give the parent a height.
 *
 * It stands on react-resizable-panels: its Group, Panel and Separator props all
 * pass through (defaultLayout, onLayoutChanged, minSize, collapsible and the rest).
 */
function ResizablePanelGroup({ className, ...props }: ResizablePrimitive.GroupProps) {
  return <ResizablePrimitive.Group data-slot="resizable-panel-group" className={cn("flex h-full w-full", className)} {...props} />
}

/**
 * One panel. Sizes are percentages of the group as strings ("30%"), or pixels as
 * numbers: defaultSize, minSize, maxSize, and collapsible with collapsedSize.
 */
function ResizablePanel({ ...props }: ResizablePrimitive.PanelProps) {
  return <ResizablePrimitive.Panel data-slot="resizable-panel" {...props} />
}

type ResizableHandleProps = ResizablePrimitive.SeparatorProps & {
  /** Draws a grip on the line, so people see it can move. */
  withHandle?: boolean
  ref?: React.Ref<HTMLDivElement>
}

/**
 * The line between two panels. Drag it, or focus it and press the arrow keys;
 * Home and End take the panel before it to its smallest and largest size, and a
 * double click puts it back where it started.
 *
 * It is a separator with a value, so it needs a name that says what it resizes:
 * aria-label="Resize sidebar".
 *
 * A disabled handle stays in the Tab order, so a screen reader still finds it and
 * a Tooltip can say why it does not move.
 */
function ResizableHandle({ withHandle, className, disabled, elementRef, ref: outerRef, ...props }: ResizableHandleProps) {
  const ref = React.useRef<HTMLDivElement | null>(null)

  // The engine drops a disabled separator from the Tab order: put it back.
  React.useLayoutEffect(() => {
    if (disabled) ref.current?.setAttribute("tabindex", "0")
  }, [disabled])

  // Without a name a screen reader says only "separator, 50".
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const handle = ref.current
    if (handle && !handle.hasAttribute("aria-label") && !handle.hasAttribute("aria-labelledby")) {
      console.warn('ResizableHandle: give it a name that says what it resizes, such as aria-label="Resize sidebar".')
    }
  }, [])

  return (
    <ResizablePrimitive.Separator
      data-slot="resizable-handle"
      disabled={disabled}
      // A Tooltip around the handle anchors itself through `ref`; the engine takes `elementRef`.
      elementRef={(node) => {
        ref.current = node
        for (const other of [elementRef, outerRef]) {
          if (typeof other === "function") other(node)
          else if (other) other.current = node
        }
      }}
      className={cn(
        // A 1px line. The pseudo-element widens what the pointer can grab to 5px without moving the panels.
        "relative flex w-px shrink-0 items-center justify-center bg-border after:absolute after:inset-y-0 after:-inset-x-0.5",
        "aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=horizontal]:after:inset-x-0 aria-[orientation=horizontal]:after:-inset-y-0.5",
        "data-[separator=hover]:bg-input data-[separator=active]:bg-ring",
        // The focused line fills with the outline's color, so the two read as one 5px bar.
        "outline-none focus-visible:z-10 focus-visible:bg-ring focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid",
        "aria-disabled:cursor-not-allowed",
        // Forced colors keeps a background only where the system paints it: the line takes the text color, a line in use the highlight.
        "forced-colors:bg-[CanvasText] forced-colors:data-[separator=active]:bg-[Highlight] forced-colors:data-[separator=hover]:bg-[Highlight] forced-colors:aria-disabled:bg-[GrayText]",
        className,
      )}
      {...props}
    >
      {withHandle ? (
        <div
          data-slot="resizable-handle-grip"
          className={cn(
            "z-10 h-6 w-1 shrink-0 rounded-full bg-border ring-2 ring-background",
            "in-aria-[orientation=horizontal]:h-1 in-aria-[orientation=horizontal]:w-6",
            "in-data-[separator=hover]:bg-input in-data-[separator=active]:bg-ring",
            "in-aria-disabled:opacity-60",
            "forced-colors:bg-[CanvasText] forced-colors:in-data-[separator=active]:bg-[Highlight] forced-colors:in-aria-disabled:bg-[GrayText] forced-colors:in-aria-disabled:opacity-100",
          )}
        />
      ) : null}
    </ResizablePrimitive.Separator>
  )
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup }
