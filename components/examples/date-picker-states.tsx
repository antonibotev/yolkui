import { DatePicker } from "@/components/ui/date-picker"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"

/** Invalid, read-only and disabled. A disabled field says why below it. */
export default function DatePickerStates() {
  return (
    <FieldGroup>
      <Field>
        <FieldLabel>Invalid</FieldLabel>
        <DatePicker defaultValue="2026-11-02" aria-invalid />
      </Field>
      <Field>
        <FieldLabel>Signed on</FieldLabel>
        <DatePicker defaultValue="2026-11-02" readOnly />
        <FieldDescription>Set when the contract was signed.</FieldDescription>
      </Field>
      <Field disabled>
        <FieldLabel>Renewal date</FieldLabel>
        <DatePicker defaultValue="2027-11-02" />
        <FieldDescription>Your plan sets the renewal date.</FieldDescription>
      </Field>
    </FieldGroup>
  )
}
