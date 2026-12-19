import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from "@/components/ui/number-field"

export default function NumberFieldDemo() {
  return (
    <Field className="w-40">
      <FieldLabel>Guests</FieldLabel>
      <NumberField defaultValue={2} min={1} max={8}>
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
      <FieldDescription>Up to 8 a table.</FieldDescription>
    </Field>
  )
}
