import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const currencies = [
  { label: "Euro (EUR)", value: "EUR" },
  { label: "US dollar (USD)", value: "USD" },
  { label: "Pound sterling (GBP)", value: "GBP" },
]

/** Read-only: full strength and sent with the form; the list opens to look, but nothing changes. */
export default function SelectReadOnly() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Billing currency</FieldLabel>
      <Select items={currencies} defaultValue="EUR" readOnly name="currency">
        <SelectTrigger className="w-full">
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
      <FieldDescription>Set by your organization&apos;s owner.</FieldDescription>
    </Field>
  )
}
