import * as React from "react"

import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// a 1.5px line below 24px, so an icon you add from lucide-react matches.

/**
 * The size-* class in a className, in pixels: `size-6` is 24. It skips a size
 * behind a breakpoint or a state (`md:size-6`); the spinner then keeps the line
 * of its base size.
 */
function sizeOf(className: string | undefined) {
  const match = /(?:^|\s)size-(\d+(?:\.\d+)?)(?=\s|$)/.exec(className ?? "")
  return match ? Number(match[1]) * 4 : 16
}

/**
 * A turning arc for a wait with no known length. 16px by default; a `size-*`
 * class resizes it and the line follows: 1.5px below 24px, Lucide's own 2 on its
 * 24 grid from there up. The colour is the text colour around it.
 *
 * It has role="status" and the name "Loading" (pass aria-label to translate it).
 * Beside a text that already says what is loading, pass aria-hidden. Inside a
 * Button use the button's own `loading` prop.
 */
function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  const size = sizeOf(className)

  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={size < 24 ? Number((36 / size).toFixed(3)) : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={cn(
        "shrink-0 animate-spin",
        // Reduced motion slows the spin and never stops it: a still arc no longer
        // reads as "working".
        "motion-reduce:animate-[spin_2s_linear_infinite]",
        className,
      )}
      {...props}
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  )
}

export { Spinner }
