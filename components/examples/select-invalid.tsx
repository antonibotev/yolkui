import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const plans = [
  { label: "Free", value: "free" },
  { label: "Pro", value: "pro" },
  { label: "Business", value: "business" },
]

/** Field invalid turns the edge and the focus outline red; FieldError says why. */
export default function SelectInvalid() {
  return (
    <Field invalid className="w-full max-w-xs">
      <FieldLabel>Plan</FieldLabel>
      <Select items={plans} required>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select a plan" />
        </SelectTrigger>
        <SelectContent>
          {plans.map((plan) => (
            <SelectItem key={plan.value} value={plan.value}>
              {plan.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldError match>Choose a plan to continue.</FieldError>
    </Field>
  )
}
