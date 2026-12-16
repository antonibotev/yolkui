import { Field, FieldDescription, FieldItem, FieldLabel, FieldLegend } from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

const plans = [
  { value: "hobby", label: "Hobby", description: "Free for personal projects, one seat." },
  { value: "pro", label: "Pro", description: "Unlimited projects and up to ten seats, billed monthly." },
]

/** A description in each FieldItem is read after its label, and lines up with the label's text. */
export default function RadioGroupDescriptions() {
  return (
    <Field>
      <RadioGroup name="plan" defaultValue="pro" className="max-w-xs">
        <FieldLegend>Plan</FieldLegend>
        {plans.map((plan) => (
          <FieldItem key={plan.value}>
            <FieldLabel>
              <RadioGroupItem value={plan.value} />
              {plan.label}
            </FieldLabel>
            <FieldDescription>{plan.description}</FieldDescription>
          </FieldItem>
        ))}
      </RadioGroup>
    </Field>
  )
}
