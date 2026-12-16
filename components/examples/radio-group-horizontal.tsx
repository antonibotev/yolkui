import { Field, FieldItem, FieldLabel, FieldLegend } from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

/** Two or three short options fit in a row; the legend stays on its own line above. */
export default function RadioGroupHorizontal() {
  return (
    <Field>
      <RadioGroup name="density" defaultValue="comfortable" orientation="horizontal">
        <FieldLegend>Density</FieldLegend>
        <FieldItem>
          <FieldLabel>
            <RadioGroupItem value="compact" />
            Compact
          </FieldLabel>
        </FieldItem>
        <FieldItem>
          <FieldLabel>
            <RadioGroupItem value="comfortable" />
            Comfortable
          </FieldLabel>
        </FieldItem>
      </RadioGroup>
    </Field>
  )
}
