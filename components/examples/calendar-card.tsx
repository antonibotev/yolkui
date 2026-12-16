"use client"

import * as React from "react"

import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

/** In a Card the calendar has no fill of its own, so it sits on the card's surface. */
export default function CalendarCard() {
  const [date, setDate] = React.useState<Date | undefined>()
  return (
    <Card className="w-fit">
      <CardHeader>
        <CardTitle render={<h3 />}>Delivery day</CardTitle>
        <CardDescription>We deliver on weekdays.</CardDescription>
      </CardHeader>
      <CardContent>
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          disabled={{ dayOfWeek: [0, 6] }}
          className="p-0"
        />
      </CardContent>
      <CardFooter className="text-body-sm text-muted-foreground" aria-live="polite">
        {date ? `Delivery on ${date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}` : "Pick a day."}
      </CardFooter>
    </Card>
  )
}
