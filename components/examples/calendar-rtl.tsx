"use client"

import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { defaultDateLib } from "react-day-picker"
import { ar } from "react-day-picker/locale"

import { Calendar, useToday } from "@/components/ui/calendar"

/**
 * A right-to-left page: the week starts at the right and ArrowLeft moves to the next
 * day (Base UI's DirectionProvider), the month and days in Arabic (locale). Arabic
 * writes a weekday as a whole word, too wide for a 32px column, so the header uses
 * its one-letter form (date-fns, as every other name in the calendar, so the server
 * and the browser write the same).
 */
export default function CalendarRtl() {
  const today = useToday()
  const [picked, setPicked] = React.useState<{ date: Date | undefined }>()
  return (
    <DirectionProvider direction="rtl">
      <Calendar
        mode="single"
        selected={picked ? picked.date : (today ?? undefined)}
        onSelect={(date) => setPicked({ date })}
        locale={ar}
        formatters={{ formatWeekdayName: (day, options, dateLib) => (dateLib ?? defaultDateLib).format(day, "EEEEE") }}
      />
    </DirectionProvider>
  )
}
