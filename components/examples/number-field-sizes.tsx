import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from "@/components/ui/number-field"

const sizes = ["xs", "sm", "default", "lg"] as const

/** size matches Button and Input: 28, 32, 36 and 40px tall. */
export default function NumberFieldSizes() {
  return (
    <div className="flex flex-wrap items-end gap-4">
      {sizes.map((size) => (
        <NumberField key={size} size={size} defaultValue={12} className="w-32">
          <NumberFieldGroup>
            <NumberFieldDecrement />
            <NumberFieldInput aria-label={`Quantity, ${size}`} />
            <NumberFieldIncrement />
          </NumberFieldGroup>
        </NumberField>
      ))}
    </div>
  )
}
