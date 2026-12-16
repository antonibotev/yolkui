"use client"

import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

const owners = [
  { label: "Ada Lovelace", value: "ada" },
  { label: "Grace Hopper", value: "grace" },
]

/** A disabled field is native: skipped by Tab, so the reason goes in a FieldDescription. */
export default function ComboboxDisabled() {
  return (
    <Field disabled className="w-full max-w-xs">
      <FieldLabel>Owner</FieldLabel>
      <Combobox items={owners} defaultValue={owners[0]} disabled>
        <ComboboxInput disabled />
        <ComboboxContent>
          <ComboboxList>
            {(item: (typeof owners)[number]) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <FieldDescription>Only an admin can change the owner.</FieldDescription>
    </Field>
  )
}
