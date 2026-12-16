"use client"

import * as React from "react"

import { Calendar } from "@/components/ui/calendar"

/** showOutsideDays fills the first and last rows with the days of the months around, in muted text. */
export default function CalendarOutsideDays() {
  const [date, setDate] = React.useState<Date | undefined>()
  return <Calendar mode="single" selected={date} onSelect={setDate} showOutsideDays fixedWeeks />
}
