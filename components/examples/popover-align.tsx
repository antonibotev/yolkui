"use client"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"

const placements = [
  { align: "start", label: "Start" },
  { align: "center", label: "Center" },
  { align: "end", label: "End" },
] as const

/** align lines the popover up with the trigger's start, center (the default) or end. */
export default function PopoverAlign() {
  return (
    <div className="flex flex-wrap gap-2">
      {placements.map(({ align, label }) => (
        <Popover key={align}>
          <PopoverTrigger render={<Button variant="outline" size="sm" />}>{label}</PopoverTrigger>
          <PopoverContent align={align} className="w-56">
            <PopoverHeader>
              <PopoverTitle>Aligned to the {label.toLowerCase()}</PopoverTitle>
              <PopoverDescription>align=&quot;{align}&quot;</PopoverDescription>
            </PopoverHeader>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  )
}
