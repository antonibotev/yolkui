"use client"

import * as React from "react"
import type { DateRange } from "react-day-picker"

import { Calendar, useToday } from "@/components/ui/calendar"

/** Today and the eight days after it. */
function nextNineDays(today: Date): DateRange {
  const to = new Date(today)
  to.setDate(to.getDate() + 8)
  return { from: today, to }
}

/** mode="range": the first click starts the range, the second ends it. Two months side by side from md. */
export default function CalendarRange() {
  const today = useToday()
  const [picked, setPicked] = React.useState<{ range: DateRange | undefined }>()
  const range = picked ? picked.range : today ? nextNineDays(today) : undefined
  return <Calendar mode="range" selected={range} onSelect={(next) => setPicked({ range: next })} numberOfMonths={2} />
}
