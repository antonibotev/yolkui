import { DatePicker } from "@/components/ui/date-picker"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

/** Type the date, or open the calendar and pick a day. Both write the same date. */
export default function DatePickerDemo() {
  return (
    <Field>
      <FieldLabel>Start date</FieldLabel>
      <DatePicker name="start" />
      <FieldDescription>Type it, or pick it from the calendar.</FieldDescription>
    </Field>
  )
}
