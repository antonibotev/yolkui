import * as React from "react"
import { useRender } from "@base-ui/react/use-render"

import { cn } from "@/lib/utils"

// What a list, a table or a page shows when it has nothing: what is missing, why,
// and what to do next.
//
//   <Empty>
//     <EmptyHeader>
//       <EmptyMedia variant="icon"><Inbox /></EmptyMedia>
//       <EmptyTitle>No messages yet</EmptyTitle>
//       <EmptyDescription>New messages show up here.</EmptyDescription>
//     </EmptyHeader>
//     <EmptyContent>
//       <Button>Write a message</Button>
//     </EmptyContent>
//   </Empty>
//
// shadcn's parts, names and data-slots, so pasted code works.

/**
 * The frame: everything centred, 24 of padding. It has no edge or fill of its
 * own; `border` gives it a dashed one, `bg-muted` a fill. It grows to fill a flex
 * parent, so it sits in the middle of an empty panel.
 */
function Empty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex w-full min-w-0 flex-1 flex-col items-center justify-center yk-empty",
        "text-center yk-empty-text",
        // A dashed edge is drawn only when `border` asks for one; forced colors keeps it.
        "forced-colors:border-[CanvasText]",
        className,
      )}
      {...props}
    />
  )
}

/** The media, the title and the description, 384 wide at most so the lines stay short. */
function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="empty-header" className={cn("flex yk-empty-header", className)} {...props} />
}

interface EmptyMediaProps extends React.ComponentProps<"div"> {
  /**
   * `default` holds anything: an avatar, a picture, a spinner. `icon` is a 40
   * square on the secondary fill for one 16px icon, hidden from a screen reader
   * because the title says the same.
   */
  variant?: "default" | "icon"
}

function EmptyMedia({ className, variant = "default", ...props }: EmptyMediaProps) {
  return (
    <div
      data-slot="empty-icon"
      data-variant={variant}
      aria-hidden={variant === "icon" ? true : undefined}
      className={cn(
        "yk-empty-icon flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
        variant === "icon" && [
          "yk-empty-icon-surface",
          // Forced colors drops the fill and the ring, so a border keeps the square.
          "forced-colors:border forced-colors:border-[CanvasText]",
        ],
        className,
      )}
      {...props}
    />
  )
}

/**
 * What is missing, in a few words. A div by default; give it the heading level
 * its place on the page calls for: `<EmptyTitle render={<h2 />}>`.
 */
function EmptyTitle({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    render,
    props: {
      ...props,
      "data-slot": "empty-title",
      className: cn("yk-empty-title", className),
    },
  })
}

/** Why it is empty and what to do next. A link inside is underlined, so colour is not its only sign. */
function EmptyDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-description"
      className={cn(
        "yk-empty-description",
        "yk-empty-description-link [&_a]:outline-none yk-empty-description-hover",
        "[&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-ring [&_a:focus-visible]:outline-solid",
        className,
      )}
      {...props}
    />
  )
}

/** The way out: buttons, a field, a link. 12 between its children, 384 wide at most. */
function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn("flex w-full yk-empty-content", className)}
      {...props}
    />
  )
}

export { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent, EmptyMedia }
export type { EmptyMediaProps }
