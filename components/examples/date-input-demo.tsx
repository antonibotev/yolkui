import { DateInput } from "@/components/ui/date-input"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

/** Click the month and type 11042026. Each part moves to the next as it fills. */
export default function DateInputDemo() {
  return (
    <Field>
      <FieldLabel>Start date</FieldLabel>
      <DateInput name="start" />
      <FieldDescription>Type the date, or step a part with the arrow keys.</FieldDescription>
    </Field>
  )
}
