import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

const regions = [
  { label: "Europe (Frankfurt)", value: "eu" },
  { label: "United States (Virginia)", value: "us" },
]

const plans = [
  { label: "Free", value: "free" },
  { label: "Pro", value: "pro" },
  { label: "Business", value: "business" },
]

/**
 * A disabled select fades but stays focusable. The reason goes in a FieldDescription,
 * which everyone sees, or in a Tooltip on the trigger, on hover and keyboard focus.
 */
export default function SelectDisabled() {
  return (
    <div className="grid w-full max-w-xs gap-6">
      <Field disabled>
        <FieldLabel>Region</FieldLabel>
        <Select items={regions} defaultValue="eu">
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {regions.map((region) => (
              <SelectItem key={region.value} value={region.value}>
                {region.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldDescription>The region is set when the project is created.</FieldDescription>
      </Field>

      <Field disabled>
        <FieldLabel>Plan</FieldLabel>
        <Select items={plans} defaultValue="pro">
          <Tooltip>
            <TooltipTrigger
              render={
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
              }
            />
            <TooltipContent>Only owners can change the plan</TooltipContent>
          </Tooltip>
          <SelectContent>
            {plans.map((plan) => (
              <SelectItem key={plan.value} value={plan.value}>
                {plan.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
    </div>
  )
}
