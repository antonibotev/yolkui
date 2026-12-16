import { Field, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const fruit = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Durian (sold out)", value: "durian", disabled: true },
]
const vegetables = [
  { label: "Carrot", value: "carrot" },
  { label: "Leek", value: "leek" },
]

/** A placeholder until something is chosen, labeled groups, a separator and a disabled item. */
export default function SelectGroups() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Produce</FieldLabel>
      <Select items={[...fruit, ...vegetables]}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select produce" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Fruit</SelectLabel>
            {fruit.map((item) => (
              <SelectItem key={item.value} value={item.value} disabled={item.disabled}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Vegetables</SelectLabel>
            {vegetables.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  )
}
