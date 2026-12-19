import { Field, FieldLabel } from "@/components/ui/field"
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from "@/components/ui/number-field"

/** format writes the value the way Intl.NumberFormat does; the field still holds a plain number. */
export default function NumberFieldFormat() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <Field className="w-44">
        <FieldLabel>Price</FieldLabel>
        <NumberField defaultValue={49} min={0} step={1} locale="en-US" format={{ style: "currency", currency: "USD" }}>
          <NumberFieldGroup>
            <NumberFieldDecrement />
            <NumberFieldInput />
            <NumberFieldIncrement />
          </NumberFieldGroup>
        </NumberField>
      </Field>
      <Field className="w-44">
        <FieldLabel>Discount</FieldLabel>
        <NumberField defaultValue={0.15} min={0} max={1} step={0.05} locale="en-US" format={{ style: "percent" }}>
          <NumberFieldGroup>
            <NumberFieldDecrement />
            <NumberFieldInput />
            <NumberFieldIncrement />
          </NumberFieldGroup>
        </NumberField>
      </Field>
      <Field className="w-44">
        <FieldLabel>Weight</FieldLabel>
        <NumberField defaultValue={2.5} min={0} step={0.5} locale="en-US" format={{ style: "unit", unit: "kilogram", maximumFractionDigits: 1 }}>
          <NumberFieldGroup>
            <NumberFieldDecrement />
            <NumberFieldInput />
            <NumberFieldIncrement />
          </NumberFieldGroup>
        </NumberField>
      </Field>
    </div>
  )
}
