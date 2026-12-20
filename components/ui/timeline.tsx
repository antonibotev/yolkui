import * as React from "react"
import { useRender } from "@base-ui/react/use-render"

import { cn } from "@/lib/utils"

type TimelineProps = React.ComponentProps<"ol"> & {
  /** `vertical` runs the events down the page. `horizontal` lays them in a row, for a few short steps. */
  orientation?: "vertical" | "horizontal"
}

/**
 * Things that happened, or will, in order: an activity feed, a changelog, the
 * steps of an order. It is an ordered list, so a screen reader says how many
 * events there are and where it is among them. Name it with aria-label.
 *
 * Nothing in it takes focus but the links and buttons you put in an event.
 */
function Timeline({ orientation = "vertical", className, ...props }: TimelineProps) {
  return (
    <ol
      data-slot="timeline"
      data-orientation={orientation}
      className={cn(
        "group/timeline m-0 flex min-w-0 list-none p-0 font-sans text-body-sm text-foreground [--timeline-marker:--spacing(5)]",
        orientation === "vertical" ? "flex-col" : "flex-row",
        className,
      )}
      {...props}
    />
  )
}

type TimelineItemProps = React.ComponentProps<"li"> & {
  /** Where the event stands in a process. A screen reader announces `current` as the current step. */
  status?: "complete" | "current" | "upcoming"
}

/**
 * One event. Put a TimelineMarker and a TimelineConnector first, then the title,
 * the time and the description. Every part is optional.
 */
function TimelineItem({ status, className, ...props }: TimelineItemProps) {
  return (
    <li
      data-slot="timeline-item"
      {...(status && { "data-status": status })}
      {...(status === "current" && { "aria-current": "step" as const })}
      className={cn(
        // The marker has its own column; everything else stacks beside it.
        "group/timeline-item relative grid min-w-0 grid-cols-[var(--timeline-marker)_minmax(0,1fr)] gap-x-3 gap-y-0.5 pb-6 last:pb-0",
        // In a row the marker sits above the text, and each event takes an equal share.
        "group-data-[orientation=horizontal]/timeline:flex-1 group-data-[orientation=horizontal]/timeline:grid-cols-1 group-data-[orientation=horizontal]/timeline:gap-y-1 group-data-[orientation=horizontal]/timeline:pe-4 group-data-[orientation=horizontal]/timeline:pb-0 group-data-[orientation=horizontal]/timeline:last:pe-0",
        className,
      )}
      {...props}
    />
  )
}

/**
 * The mark on the line: a dot, or the icon you put in it. It is for the eye only,
 * so say what a status means in the title or the description too.
 */
function TimelineMarker({ className, children, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="timeline-marker"
      aria-hidden="true"
      className={cn(
        "relative z-10 col-start-1 flex size-(--timeline-marker) shrink-0 items-center justify-center self-start rounded-full",
        "group-data-[orientation=horizontal]/timeline:mb-1",
        children
          ? // An icon sits in a filled circle; the current step's is solid.
            "bg-muted text-foreground group-data-[status=current]/timeline-item:bg-foreground group-data-[status=current]/timeline-item:text-background group-data-[status=upcoming]/timeline-item:text-muted-foreground forced-colors:border forced-colors:border-[CanvasText] [&_svg]:size-3 [&_svg]:shrink-0 [&_svg]:[stroke-width:3]"
          : "",
        className,
      )}
      {...props}
    >
      {children ?? (
        <span
          data-slot="timeline-dot"
          className={cn(
            "block size-2 rounded-full bg-muted-foreground forced-colors:bg-[CanvasText]",
            "group-data-[status=complete]/timeline-item:bg-foreground group-data-[status=current]/timeline-item:bg-foreground group-data-[status=current]/timeline-item:ring-4 group-data-[status=current]/timeline-item:ring-foreground/15",
            "group-data-[status=upcoming]/timeline-item:border-[1.5px] group-data-[status=upcoming]/timeline-item:border-input group-data-[status=upcoming]/timeline-item:bg-background",
            "forced-colors:group-data-[status=upcoming]/timeline-item:border-[CanvasText] forced-colors:group-data-[status=upcoming]/timeline-item:bg-[Canvas]",
          )}
        />
      )}
    </span>
  )
}

/** The line from this event's marker to the next one. The last event draws none. */
function TimelineConnector({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="timeline-connector"
      aria-hidden="true"
      className={cn(
        "absolute bg-border group-last/timeline-item:hidden forced-colors:bg-[CanvasText]",
        // Down the middle of the marker's column, from under the marker to the next event.
        "start-[calc(var(--timeline-marker)/2-0.5px)] top-[calc(var(--timeline-marker)+--spacing(1))] bottom-1 w-px",
        // In a row: along the middle of the marker, from beside it to the next event.
        "group-data-[orientation=horizontal]/timeline:start-[calc(var(--timeline-marker)+--spacing(1))] group-data-[orientation=horizontal]/timeline:end-1 group-data-[orientation=horizontal]/timeline:top-[calc(var(--timeline-marker)/2-0.5px)] group-data-[orientation=horizontal]/timeline:bottom-auto group-data-[orientation=horizontal]/timeline:h-px group-data-[orientation=horizontal]/timeline:w-auto",
        className,
      )}
      {...props}
    />
  )
}

const besideMarker = "col-start-2 min-w-0 group-data-[orientation=horizontal]/timeline:col-start-1"

/** What happened, in a few words. render={<h3 />} makes it a heading, so a reader can move from event to event by heading. */
function TimelineTitle({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    render,
    props: { "data-slot": "timeline-title", ...props, className: cn(besideMarker, "leading-5 font-medium group-data-[status=upcoming]/timeline-item:text-muted-foreground", className) },
  })
}

/** When it happened. Pass dateTime with the date a machine reads, and write the text for people: "2:32 PM", "Yesterday". */
function TimelineTime({ className, ...props }: React.ComponentProps<"time">) {
  return <time data-slot="timeline-time" className={cn(besideMarker, "text-caption text-muted-foreground", className)} {...props} />
}

/** More about the event. A link in it takes an underline. */
function TimelineDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="timeline-description"
      className={cn(
        besideMarker,
        "text-muted-foreground [&_a]:rounded-xs [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4",
        "[&_a]:outline-none [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-ring [&_a:focus-visible]:outline-solid",
        className,
      )}
      {...props}
    />
  )
}

export { Timeline, TimelineConnector, TimelineDescription, TimelineItem, TimelineMarker, TimelineTime, TimelineTitle }
