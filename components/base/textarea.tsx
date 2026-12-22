"use client"

import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"

import { cn } from "@/lib/utils"

export interface TextareaProps extends Omit<React.ComponentProps<"textarea">, "className"> {
  className?: string
}

/** Input's soft surface and states, on a textarea that grows with its content. */
function Textarea({ className, rows, style, ...props }: TextareaProps) {
  return (
    <FieldPrimitive.Control
      render={<textarea />}
      data-slot="textarea"
      className={cn(
        "flex yk-textarea field-sizing-content",
        "yk-textarea-text",
        "not-disabled:not-focus-visible:not-read-only:aria-invalid:hover:shadow-soft-invalid-hover",
        // Same focus as Input: 2px from the soft ring to 1px outside it.
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-1 focus-visible:outline-ring",
        "aria-invalid:shadow-soft-invalid aria-invalid:outline-destructive",
        "disabled:cursor-not-allowed disabled:opacity-60",
        "yk-textarea-readonly",
        // Forced-colors mode drops box-shadows: a system-colour border keeps the edge.
        "forced-colors:border forced-colors:border-[CanvasText]",
        // Disabled there turns GrayText instead of fading, as on Input and Button.
        "forced-colors:disabled:opacity-100 forced-colors:disabled:border-[GrayText] forced-colors:disabled:text-[GrayText]",
        className,
      )}
      // A field that grows with its content ignores rows, so rows sets its least
      // height instead: that many lines and the 8px padding above and below.
      style={rows ? { minHeight: `calc(${rows}lh + 1rem)`, ...style } : style}
      {...({ ...props, rows } as FieldPrimitive.Control.Props)}
    />
  )
}

export { Textarea }
