"use client"

import { DatePicker } from "@/components/ui/date-picker"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"

const weekend = (date: string) => [0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay())

/** Weekdays in November 2026 only. The calendar greys out the rest, and a typed one is invalid. */
export default function DatePickerRange() {
  return (
    <Field validationMode="onBlur">
      <FieldLabel>Delivery date</FieldLabel>
      <DatePicker defaultValue="2026-11-02" min="2026-11-01" max="2026-11-30" unavailable={weekend} />
      <FieldDescription>Monday to Friday, in November.</FieldDescription>
      <FieldError />
    </Field>
  )
}
