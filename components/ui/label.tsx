"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * A plain label for a control outside a Field (`<Label htmlFor="terms">`). Inside a
 * Field use FieldLabel, which also wires the description and error. Placed after a
 * Checkbox, radio or Switch, it fades and stops pointing with it while that is disabled.
 */
function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "flex w-fit items-center gap-2 font-sans text-label text-foreground select-none",
        "peer-data-[slot=checkbox]:peer-not-data-disabled:peer-not-data-readonly:cursor-pointer peer-data-[slot=radio-group-item]:peer-not-data-disabled:peer-not-data-readonly:cursor-pointer peer-data-[slot=switch]:peer-not-data-disabled:peer-not-data-readonly:cursor-pointer",
        "peer-data-disabled:cursor-not-allowed peer-data-disabled:opacity-60",
        "forced-colors:peer-data-disabled:text-[GrayText] forced-colors:peer-data-disabled:opacity-100",
        className,
      )}
      {...props}
    />
  )
}

export { Label }
