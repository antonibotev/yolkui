"use client"

import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"

import { cn } from "@/lib/utils"

/**
 * Lets className be a function of Base UI's state, as Base UI allows. Copied into
 * each component file so it installs alone, even into a project whose utils
 * predate it.
 */
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

/**
 * A 1px line between two pieces of content. A screen reader reads it as a
 * separator. Horizontal by default; vertical, it takes the height of the row it
 * sits in. For a line that only decorates, pass aria-hidden.
 */
function Separator({ className, orientation = "horizontal", ...props }: SeparatorPrimitive.Props) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      className={mergeClassName(
        cn(
          "shrink-0 bg-border",
          "data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full",
          // self-stretch, not h-full: a percentage height needs a parent with a
          // set height, and a row of text rarely has one.
          "data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
          // Forced colors drops a fill, so the line takes a system colour.
          "forced-colors:bg-[CanvasText]",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Separator }
