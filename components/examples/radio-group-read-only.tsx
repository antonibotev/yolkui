import { Field, FieldDescription, FieldItem, FieldLabel, FieldLegend } from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

/**
 * Read-only shows a choice that someone else controls: full strength, submitted with
 * the form, but it cannot change. Say who controls it in a description.
 */
export default function RadioGroupReadOnly() {
  return (
    <Field className="max-w-xs">
      <RadioGroup name="billing" defaultValue="yearly" readOnly>
        <FieldLegend>Billing</FieldLegend>
        <FieldItem>
          <FieldLabel>
            <RadioGroupItem value="monthly" />
            Monthly
          </FieldLabel>
        </FieldItem>
        <FieldItem>
          <FieldLabel>
            <RadioGroupItem value="yearly" />
            Yearly
          </FieldLabel>
        </FieldItem>
      </RadioGroup>
      <FieldDescription>Set by your organization. Ask an admin to change it.</FieldDescription>
    </Field>
  )
}
