"use client"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import { Field, FieldLabel } from "@/components/ui/field"

const tags = [
  { label: "Bug", value: "bug" },
  { label: "Feature", value: "feature" },
  { label: "Docs", value: "docs" },
]

/** showClear={false} keeps the chevron alone; showTrigger={false} leaves a plain field that opens as you type. */
export default function ComboboxFieldButtons() {
  return (
    <div className="grid w-full max-w-xs gap-6">
      <Field>
        <FieldLabel>Label</FieldLabel>
        <Combobox items={tags} defaultValue={tags[0]}>
          <ComboboxInput showClear={false} />
          <ComboboxContent>
            <ComboboxList>
              {(item: (typeof tags)[number]) => (
                <ComboboxItem key={item.value} value={item}>
                  {item.label}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </Field>
      <Field>
        <FieldLabel>Search tags</FieldLabel>
        <Combobox items={tags}>
          <ComboboxInput showTrigger={false} showClear={false} placeholder="Type to search" />
          <ComboboxContent>
            <ComboboxEmpty>No tag found.</ComboboxEmpty>
            <ComboboxList>
              {(item: (typeof tags)[number]) => (
                <ComboboxItem key={item.value} value={item}>
                  {item.label}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </Field>
    </div>
  )
}
