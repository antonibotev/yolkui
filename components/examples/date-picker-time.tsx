import { DatePicker } from "@/components/ui/date-picker"
import { Field, FieldLabel } from "@/components/ui/field"

/** A date with its time: the calendar changes the day and the time stays as typed. */
export default function DatePickerTime() {
  return (
    <Field>
      <FieldLabel>Departure</FieldLabel>
      <DatePicker granularity="minute" locale="en-US" defaultValue="2026-11-02T14:30" />
    </Field>
  )
}
