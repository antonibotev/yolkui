"use client"

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsTrigger,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxSearch,
  ComboboxValue,
} from "@/components/ui/combobox"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

const frameworks = [
  { label: "Next.js", value: "next" },
  { label: "Remix", value: "remix" },
  { label: "Astro", value: "astro" },
  { label: "SvelteKit", value: "sveltekit" },
  { label: "Nuxt", value: "nuxt" },
  { label: "Gatsby", value: "gatsby" },
]

type Framework = (typeof frameworks)[number]

/**
 * Each value is a chip with its own ×. The + opens the list, the search field at its
 * top; the list stays open while you pick.
 */
export default function ComboboxMultiple() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Frameworks</FieldLabel>
      <Combobox items={frameworks} multiple defaultValue={[frameworks[0], frameworks[2]]}>
        <ComboboxChips aria-label="Selected frameworks">
          <ComboboxValue>
            {(values: Framework[]) =>
              values.map((item) => <ComboboxChip key={item.value}>{item.label}</ComboboxChip>)
            }
          </ComboboxValue>
          <ComboboxChipsTrigger placeholder="Select" />
        </ComboboxChips>
        <ComboboxContent aria-label="Frameworks">
          <ComboboxSearch placeholder="Search" aria-label="Search frameworks" />
          <ComboboxEmpty>No framework found.</ComboboxEmpty>
          <ComboboxList>
            {(item: Framework) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <FieldDescription>Pick any you work in.</FieldDescription>
    </Field>
  )
}
