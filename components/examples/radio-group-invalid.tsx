import { Field, FieldError, FieldItem, FieldLabel, FieldLegend } from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

/** The Field holds the whole group, so one error covers it. Red is never the only signal. */
export default function RadioGroupInvalid() {
  return (
    <Field invalid>
      <RadioGroup name="contact" required>
        <FieldLegend>Contact me by</FieldLegend>
        <FieldItem>
          <FieldLabel>
            <RadioGroupItem value="email" />
            Email
          </FieldLabel>
        </FieldItem>
        <FieldItem>
          <FieldLabel>
            <RadioGroupItem value="phone" />
            Phone
          </FieldLabel>
        </FieldItem>
      </RadioGroup>
      <FieldError match>Choose how we should reach you.</FieldError>
    </Field>
  )
}
