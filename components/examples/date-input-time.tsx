import { DateInput } from "@/components/ui/date-input"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"

/** A date with its time, on the locale's clock and on a 24-hour one. Type P or A to switch AM and PM. */
export default function DateInputTime() {
  return (
    <FieldGroup>
      <Field>
        <FieldLabel>Departure</FieldLabel>
        <DateInput granularity="minute" locale="en-US" defaultValue="2026-11-02T14:30" />
      </Field>
      <Field>
        <FieldLabel>Arrival</FieldLabel>
        <DateInput granularity="minute" locale="en-US" hourCycle={24} defaultValue="2026-11-02T18:05" />
      </Field>
    </FieldGroup>
  )
}
