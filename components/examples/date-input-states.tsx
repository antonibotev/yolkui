import { DateInput } from "@/components/ui/date-input"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"

/** Invalid, read-only and disabled. A disabled field says why below it. */
export default function DateInputStates() {
  return (
    <FieldGroup>
      <Field>
        <FieldLabel>Invalid</FieldLabel>
        <DateInput defaultValue="2026-11-02" aria-invalid />
      </Field>
      <Field>
        <FieldLabel>Signed on</FieldLabel>
        <DateInput defaultValue="2026-11-02" readOnly />
        <FieldDescription>Set when the contract was signed.</FieldDescription>
      </Field>
      <Field disabled>
        <FieldLabel>Renewal date</FieldLabel>
        <DateInput defaultValue="2027-11-02" />
        <FieldDescription>Your plan sets the renewal date.</FieldDescription>
      </Field>
    </FieldGroup>
  )
}
