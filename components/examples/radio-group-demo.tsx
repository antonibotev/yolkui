import { Field, FieldItem, FieldLabel, FieldLegend } from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

/** The legend names the group; each label wraps its radio, so a click on the text picks it too. */
export default function RadioGroupDemo() {
  return (
    <Field>
      <RadioGroup name="delivery" defaultValue="standard">
        <FieldLegend>Delivery</FieldLegend>
        <FieldItem>
          <FieldLabel>
            <RadioGroupItem value="standard" />
            Standard
          </FieldLabel>
        </FieldItem>
        <FieldItem>
          <FieldLabel>
            <RadioGroupItem value="express" />
            Express
          </FieldLabel>
        </FieldItem>
        <FieldItem>
          <FieldLabel>
            <RadioGroupItem value="overnight" />
            Overnight
          </FieldLabel>
        </FieldItem>
      </RadioGroup>
    </Field>
  )
}
