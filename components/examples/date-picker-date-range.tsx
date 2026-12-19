"use client"

import { DateRangePicker } from "@/components/ui/date-picker"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"

/** Two dates in one field. Type them, or open the calendar and pick the first day, then the last. */
export default function DatePickerDateRange() {
  return (
    <Field validationMode="onBlur">
      <FieldLabel>Stay</FieldLabel>
      <DateRangePicker defaultValue={["2026-11-02", "2026-11-09"]} />
      <FieldDescription>Check-in, then check-out.</FieldDescription>
      <FieldError />
    </Field>
  )
}
