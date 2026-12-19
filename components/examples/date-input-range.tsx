import { DateInput } from "@/components/ui/date-input"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"

/** Change the year to 2027 and leave the field: the date is out of range. */
export default function DateInputRange() {
  return (
    <Field validationMode="onBlur">
      <FieldLabel>Check-in</FieldLabel>
      <DateInput min="2026-01-01" max="2026-12-31" defaultValue="2026-06-15" />
      <FieldDescription>Any day in 2026.</FieldDescription>
      <FieldError />
    </Field>
  )
}
