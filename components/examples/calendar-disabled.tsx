"use client"

import * as React from "react"

import { Calendar, useToday } from "@/components/ui/calendar"

/** disabled takes dates and rules: here every past day and every weekend. */
export default function CalendarDisabled() {
  const [date, setDate] = React.useState<Date | undefined>()
  const today = useToday()
  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={setDate}
      disabled={[...(today ? [{ before: today }] : []), { dayOfWeek: [0, 6] }]}
      startMonth={today ?? undefined}
    />
  )
}
