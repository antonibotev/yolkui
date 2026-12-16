"use client"

import * as React from "react"

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsTrigger,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxSearch,
  ComboboxValue,
} from "@/components/ui/combobox"

const fruits = ["Apple", "Banana", "Blueberry", "Grapes", "Pineapple"].map((label) => ({ label, value: label.toLowerCase() }))
type Fruit = (typeof fruits)[number]

const list = (
  <ComboboxList>
    {(item: Fruit) => (
      <ComboboxItem key={item.value} value={item}>
        {item.label}
      </ComboboxItem>
    )}
  </ComboboxList>
)

function Single({ name, label, ...props }: { name: string; label: string; defaultValue?: Fruit; readOnly?: boolean }) {
  return (
    <Combobox items={fruits} name={name} {...props}>
      <ComboboxInput aria-label={label} placeholder="Pick a fruit" />
      <ComboboxContent>
        <ComboboxEmpty>No fruit found.</ComboboxEmpty>
        {list}
      </ComboboxContent>
    </Combobox>
  )
}

/** A form the browser really submits, and a field at the bottom of the screen. */
export function ComboboxFixture() {
  const [sent, setSent] = React.useState("")
  return (
    <div className="flex flex-col gap-8">
      <form
        className="flex flex-col items-start gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          setSent([...new FormData(event.currentTarget).entries()].map(([key, value]) => `${key}=${value}`).join("&"))
        }}
      >
        <Single name="single" label="Single" defaultValue={fruits[1]} />
        <Combobox items={fruits} multiple name="several" defaultValue={[fruits[0]]}>
          <ComboboxChips aria-label="Chosen fruit">
            <ComboboxValue>
              {(values: Fruit[]) => values.map((item) => <ComboboxChip key={item.value}>{item.label}</ComboboxChip>)}
            </ComboboxValue>
            <ComboboxChipsTrigger aria-label="Several" />
          </ComboboxChips>
          <ComboboxContent aria-label="Fruit">
            <ComboboxSearch aria-label="Search fruit" />
            {list}
          </ComboboxContent>
        </Combobox>
        <Single name="kept" label="Kept" defaultValue={fruits[3]} readOnly />
        <button type="submit">Send</button>
        <output aria-label="Sent">{sent}</output>
      </form>
      <div className="flex h-[calc(100vh-4rem)] items-end">
        <Single name="edge" label="At the bottom" />
      </div>
    </div>
  )
}
