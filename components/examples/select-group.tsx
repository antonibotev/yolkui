import { ButtonGroup } from "@/components/ui/button-group"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const currencies = [
  { label: "EUR", value: "EUR" },
  { label: "USD", value: "USD" },
  { label: "GBP", value: "GBP" },
]

const units = [
  { label: "kg", value: "kg" },
  { label: "lb", value: "lb" },
]

/** In a ButtonGroup a select joins its neighbors like a field, before or after an Input. */
export default function SelectGroupExample() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <ButtonGroup aria-label="Price" className="w-full">
        <Select items={currencies} defaultValue="EUR">
          <SelectTrigger aria-label="Currency">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {currencies.map((currency) => (
              <SelectItem key={currency.value} value={currency.value}>
                {currency.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input type="text" inputMode="decimal" aria-label="Price" placeholder="0.00" />
      </ButtonGroup>

      <ButtonGroup aria-label="Weight" className="w-full">
        <Input type="text" inputMode="decimal" aria-label="Weight" defaultValue="72" />
        <Select items={units} defaultValue="kg">
          <SelectTrigger aria-label="Unit">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {units.map((unit) => (
              <SelectItem key={unit.value} value={unit.value}>
                {unit.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </ButtonGroup>
    </div>
  )
}
