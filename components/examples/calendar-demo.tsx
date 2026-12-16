"use client"

import * as React from "react"

import { Calendar, useToday } from "@/components/ui/calendar"

/**
 * Today is picked until another day is. useToday is null on the server and while the
 * page hydrates, so the HTML never depends on the server's clock; picked holds the
 * visitor's own choice, unpicking included.
 */
export default function CalendarDemo() {
  const today = useToday()
  const [picked, setPicked] = React.useState<{ date: Date | undefined }>()
  return (
    <Calendar
      mode="single"
      selected={picked ? picked.date : (today ?? undefined)}
      onSelect={(date) => setPicked({ date })}
    />
  )
}
