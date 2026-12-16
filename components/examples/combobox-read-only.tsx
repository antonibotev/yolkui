"use client"

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsTrigger,
  ComboboxInput,
  ComboboxValue,
} from "@/components/ui/combobox"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

const frameworks = [
  { label: "Next.js", value: "next" },
  { label: "Remix", value: "remix" },
  { label: "Astro", value: "astro" },
]

type Framework = (typeof frameworks)[number]

/**
 * Read-only shows the value at full strength and is submitted with the form, but cannot
 * change: no ×, no chevron, chips without ×. Say who can change it in a FieldDescription.
 */
export default function ComboboxReadOnly() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-6">
      <Field>
        <FieldLabel>Framework</FieldLabel>
        <Combobox items={frameworks} defaultValue={frameworks[0]} readOnly name="framework">
          <ComboboxInput />
        </Combobox>
        <FieldDescription>Set when the project was created.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Frameworks</FieldLabel>
        <Combobox items={frameworks} multiple defaultValue={[frameworks[0], frameworks[2]]} readOnly name="frameworks">
          <ComboboxChips aria-label="Selected frameworks">
            <ComboboxValue>
              {(values: Framework[]) =>
                values.map((item) => <ComboboxChip key={item.value}>{item.label}</ComboboxChip>)
              }
            </ComboboxValue>
            <ComboboxChipsTrigger />
          </ComboboxChips>
        </Combobox>
        <FieldDescription>Only an admin can change them.</FieldDescription>
      </Field>
    </div>
  )
}
