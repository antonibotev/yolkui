import { DatePicker } from "@/components/ui/date-picker"
import { Field, FieldLabel } from "@/components/ui/field"

/** A date of birth: the calendar's month and year turn into lists, to jump decades. */
export default function DatePickerDropdown() {
  return (
    <Field>
      <FieldLabel>Date of birth</FieldLabel>
      <DatePicker
        name="birthday"
        defaultValue="1990-05-12"
        max="2026-12-31"
        calendar={{ captionLayout: "dropdown", startMonth: new Date(1930, 0), endMonth: new Date(2026, 11) }}
      />
    </Field>
  )
}
