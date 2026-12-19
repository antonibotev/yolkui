import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from "@/components/ui/number-field"

/** step sets how far a button or an arrow key moves; Shift takes largeStep and Alt smallStep. */
export default function NumberFieldStep() {
  return (
    <Field className="w-44">
      <FieldLabel>Seats</FieldLabel>
      <NumberField defaultValue={10} min={5} max={100} step={5} largeStep={25} snapOnStep>
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
      <FieldDescription>Sold in packs of 5, from 5 to 100.</FieldDescription>
    </Field>
  )
}
