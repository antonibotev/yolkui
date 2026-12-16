import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"

/** Red is never the only signal: the error says what to do, beside an icon. */
export default function CheckboxInvalid() {
  return (
    <Field invalid>
      <FieldLabel>
        <Checkbox name="terms" required />
        I agree to the terms
      </FieldLabel>
      <FieldError match>Accept the terms to continue.</FieldError>
    </Field>
  )
}
