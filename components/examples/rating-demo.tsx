"use client"

import * as React from "react"

import { Rating } from "@/components/ui/rating"

/** Pick a score: press a star, or focus the row and use the arrow keys. The line beside it says the score in words. */
export default function RatingDemo() {
  const [value, setValue] = React.useState<number | null>(4)
  return (
    <div className="flex items-center gap-3">
      <Rating aria-label="Your rating" value={value} onValueChange={setValue} />
      <span aria-live="polite" className="text-body-sm text-muted-foreground">
        {value === null ? "No rating yet" : `${value} out of 5`}
      </span>
    </div>
  )
}
