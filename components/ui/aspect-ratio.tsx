import * as React from "react"

import { cn } from "@/lib/utils"

interface AspectRatioProps extends React.ComponentProps<"div"> {
  /** Width divided by height: `16 / 9`, `4 / 3`, `1`. A square by default. */
  ratio?: number
}

/**
 * A box that keeps its width-to-height ratio at any width, so a picture, a video
 * or a map holds its place before it loads and the page does not jump.
 *
 * The box sets the shape; what is inside fills it: `size-full object-cover` on an
 * image. It is `relative`, so a caption or a badge can sit on top with `absolute`.
 */
function AspectRatio({ ratio = 1, className, style, ...props }: AspectRatioProps) {
  return (
    <div
      data-slot="aspect-ratio"
      style={{ "--ratio": ratio, ...style } as React.CSSProperties}
      className={cn("relative aspect-(--ratio)", className)}
      {...props}
    />
  )
}

export { AspectRatio }
export type { AspectRatioProps }
