"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { DateRangePicker, type DateRange } from "@/components/ui/date-picker"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"

const nights = ([start, end]: DateRange) => (start && end ? Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000) : null)

/** The form gets each date under its own name. An end before the start, one date alone, or a stay longer than 14 nights stops it with a message. */
export default function DatePickerDateRangeForm() {
  const [stay, setStay] = React.useState<DateRange>([null, null])
  const [sent, setSent] = React.useState("")
  const count = nights(stay)
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault()
        setSent([...new FormData(event.currentTarget)].map(([name, value]) => `${name}=${value}`).join(", "))
      }}
    >
      <Field validationMode="onBlur">
        <FieldLabel>Stay</FieldLabel>
        <DateRangePicker value={stay} onValueChange={setStay} startName="checkIn" endName="checkOut" min="2026-11-01" max="2026-12-31" minDays={2} maxDays={15} required />
        <FieldDescription>{count === null ? "One to 14 nights, in November or December 2026." : `${count} ${count === 1 ? "night" : "nights"}.`}</FieldDescription>
        <FieldError />
      </Field>
      <Button type="submit" className="self-start">
        Book
      </Button>
      <p aria-live="polite" className="min-h-5 text-body-sm text-muted-foreground">
        {sent && `Sent ${sent}`}
      </p>
    </form>
  )
}
