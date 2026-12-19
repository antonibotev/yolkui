import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from "@/components/ui/number-field"

/** Disabled fades and takes no input; read-only keeps its value readable and submits it; invalid pairs the red ring with a message. */
export default function NumberFieldStates() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <Field disabled className="w-44">
        <FieldLabel>Seats</FieldLabel>
        <NumberField defaultValue={10} disabled>
          <NumberFieldGroup>
            <NumberFieldDecrement />
            <NumberFieldInput />
            <NumberFieldIncrement />
          </NumberFieldGroup>
        </NumberField>
        <FieldDescription>Your plan sets the seats.</FieldDescription>
      </Field>
      <Field className="w-44">
        <FieldLabel>Order number</FieldLabel>
        <NumberField defaultValue={4821} readOnly format={{ useGrouping: false }}>
          <NumberFieldGroup>
            <NumberFieldDecrement />
            <NumberFieldInput />
            <NumberFieldIncrement />
          </NumberFieldGroup>
        </NumberField>
        <FieldDescription>Set when the order was placed.</FieldDescription>
      </Field>
      <Field invalid className="w-44">
        <FieldLabel>Guests</FieldLabel>
        <NumberField defaultValue={12} allowOutOfRange max={8}>
          <NumberFieldGroup>
            <NumberFieldDecrement />
            <NumberFieldInput />
            <NumberFieldIncrement />
          </NumberFieldGroup>
        </NumberField>
        <FieldError match>A table seats 8 at most.</FieldError>
      </Field>
    </div>
  )
}
