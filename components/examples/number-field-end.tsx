import { Field, FieldLabel } from "@/components/ui/field"
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from "@/components/ui/number-field"

/** The parts can come in any order: here the field first and both buttons at its end, with the number at the start. */
export default function NumberFieldEnd() {
  return (
    <Field className="w-44">
      <FieldLabel>Quantity</FieldLabel>
      <NumberField defaultValue={1} min={1}>
        <NumberFieldGroup>
          <NumberFieldInput className="text-start" />
          <NumberFieldDecrement />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
    </Field>
  )
}
