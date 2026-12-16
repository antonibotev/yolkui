"use client"

import * as React from "react"

import { Calendar } from "@/components/ui/calendar"

/**
 * captionLayout="dropdown" turns the month's name into a month and a year list, to
 * jump far, as for a date of birth. startMonth and endMonth set the years listed.
 */
export default function CalendarDropdown() {
  const [date, setDate] = React.useState<Date | undefined>(new Date(1990, 4, 12))
  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={setDate}
      captionLayout="dropdown"
      defaultMonth={new Date(1990, 4)}
      startMonth={new Date(1930, 0)}
      endMonth={new Date(2026, 11)}
    />
  )
}
