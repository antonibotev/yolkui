import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const fruits = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Blueberry", value: "blueberry" },
  { label: "Grapes", value: "grapes" },
  { label: "Pineapple", value: "pineapple" },
]

/** With a mouse or the keyboard the list opens over the trigger, the chosen item on the trigger's text. */
export default function SelectDemo() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Fruit</FieldLabel>
      <Select items={fruits} defaultValue="banana">
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {fruits.map((fruit) => (
            <SelectItem key={fruit.value} value={fruit.value}>
              {fruit.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldDescription>Delivered on Thursdays.</FieldDescription>
    </Field>
  )
}
