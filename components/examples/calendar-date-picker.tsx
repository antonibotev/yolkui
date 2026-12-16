"use client"

import * as React from "react"
import { CalendarDays } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Field, FieldLabel } from "@/components/ui/field"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

/**
 * A date picker: a Button that opens a Calendar in a Popover. The button is named by
 * its label and its text together ("Delivery date, Pick a date", then "Delivery
 * date, November 24, 2026"), so a screen reader hears what the date is for and its
 * value. The popover drops its own padding (the calendar has 12 of its own) and takes
 * an aria-label, since it has no title. Focus starts on the picked day, or today;
 * picking a day closes it and focus returns to the button.
 */
export default function CalendarDatePicker() {
  const id = React.useId()
  const [open, setOpen] = React.useState(false)
  const [date, setDate] = React.useState<Date | undefined>()
  return (
    <Field className="w-56">
      <FieldLabel id={`${id}-label`}>Delivery date</FieldLabel>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              id={`${id}-button`}
              variant="outline"
              className="w-full justify-start"
              aria-labelledby={`${id}-label ${id}-button`}
            />
          }
        >
          <CalendarDays />
          {date ? (
            date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
          ) : (
            <span className="text-muted-foreground">Pick a date</span>
          )}
        </PopoverTrigger>
        {/* Focus starts on the picked day, or today (the APG date picker), not on the first arrow. */}
        <PopoverContent align="start" className="w-auto p-0" aria-label="Choose a date" initialFocus={false}>
          <Calendar
            autoFocus
            mode="single"
            selected={date}
            defaultMonth={date}
            onSelect={(day) => {
              setDate(day)
              setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
    </Field>
  )
}
