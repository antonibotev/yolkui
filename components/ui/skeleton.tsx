import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * A grey block in the shape of content that is still loading. Size and shape come
 * from className: `h-4 w-48` for a line of text, `size-10 rounded-full` for an
 * avatar.
 *
 * A screen reader skips it (aria-hidden): a page of "loading" blocks says nothing
 * useful. Say it once instead, with aria-busy on the region and a visually hidden
 * "Loading" text.
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-md bg-muted",
        // Reduced motion: the block stays, the pulse stops.
        "motion-reduce:animate-none",
        // Forced colors drops the fill, so an outline keeps the shape.
        "forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-solid forced-colors:outline-[GrayText]",
        className,
      )}
      {...props}
    />
  )
}

export { Skeleton }
