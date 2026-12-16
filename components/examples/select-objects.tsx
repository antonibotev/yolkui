"use client"

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type Method = { id: string; name: string }

const methods: Method[] = [
  { id: "standard", name: "Standard" },
  { id: "express", name: "Express" },
  { id: "pickup", name: "Pick up in store" },
]

const fromServer: Method = { id: "express", name: "Express" }

/** Objects as values: matched by id, sent with the form as their id. */
export default function SelectObjects() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Shipping</FieldLabel>
      <Select
        items={methods.map((method) => ({ label: method.name, value: method }))}
        defaultValue={fromServer}
        isItemEqualToValue={(item, value) => item.id === value.id}
        itemToStringValue={(method) => method.id}
        name="shipping"
      >
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {methods.map((method) => (
            <SelectItem key={method.id} value={method}>
              {method.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldDescription>The form sends the method&apos;s id.</FieldDescription>
    </Field>
  )
}
