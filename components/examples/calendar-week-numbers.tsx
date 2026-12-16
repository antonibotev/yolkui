"use client"

import * as React from "react"

import { Calendar, useToday } from "@/components/ui/calendar"

/** showWeekNumber adds each week's number at the start of its row, for planning by week. */
export default function CalendarWeekNumbers() {
  const today = useToday()
  const [picked, setPicked] = React.useState<{ date: Date | undefined }>()
  return (
    <Calendar
      mode="single"
      selected={picked ? picked.date : (today ?? undefined)}
      onSelect={(date) => setPicked({ date })}
      showWeekNumber
    />
  )
}
