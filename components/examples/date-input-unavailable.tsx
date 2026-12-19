"use client"

import { DateInput } from "@/components/ui/date-input"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"

const weekend = (date: string) => [0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay())

/** Step the day back from Monday the 2nd to Sunday the 1st and leave the field. */
export default function DateInputUnavailable() {
  return (
    <Field validationMode="onBlur">
      <FieldLabel>Delivery date</FieldLabel>
      <DateInput defaultValue="2026-11-02" unavailable={weekend} />
      <FieldDescription>We deliver Monday to Friday.</FieldDescription>
      <FieldError />
    </Field>
  )
}
