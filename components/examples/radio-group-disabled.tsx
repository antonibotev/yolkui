import { Field, FieldItem, FieldLabel, FieldLegend } from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

/**
 * A disabled option fades with its label and cannot be picked, but stays focusable:
 * arrow keys land on it without selecting it, so a tooltip can say why.
 */
export default function RadioGroupDisabled() {
  return (
    <Field>
      <RadioGroup name="region" defaultValue="eu">
        <FieldLegend>Region</FieldLegend>
        <FieldItem>
          <FieldLabel>
            <RadioGroupItem value="eu" />
            Europe (Frankfurt)
          </FieldLabel>
        </FieldItem>
        <FieldItem>
          <FieldLabel>
            <RadioGroupItem value="us" />
            United States (Virginia)
          </FieldLabel>
        </FieldItem>
        <FieldItem>
          <FieldLabel>
            <Tooltip>
              <TooltipTrigger render={<RadioGroupItem value="asia" disabled />} />
              <TooltipContent>Opens in December</TooltipContent>
            </Tooltip>
            Asia (Tokyo)
          </FieldLabel>
        </FieldItem>
      </RadioGroup>
    </Field>
  )
}
