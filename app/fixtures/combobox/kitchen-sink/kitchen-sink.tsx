"use client"

import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"

import ComboboxAutoHighlight from "@/components/examples/combobox-auto-highlight"
import ComboboxDemo from "@/components/examples/combobox-demo"
import ComboboxDisabled from "@/components/examples/combobox-disabled"
import ComboboxFieldButtons from "@/components/examples/combobox-field-buttons"
import ComboboxGroups from "@/components/examples/combobox-groups"
import ComboboxInvalid from "@/components/examples/combobox-invalid"
import ComboboxMultiple from "@/components/examples/combobox-multiple"
import ComboboxReadOnly from "@/components/examples/combobox-read-only"
import ComboboxSizes from "@/components/examples/combobox-sizes"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox"

const fruits = ["Apple", "Banana", "Cherry"].map((label) => ({ label, value: label.toLowerCase() }))
type Fruit = (typeof fruits)[number]

/** One field named after the variant, so no two on the page share a name. */
function Fruit({ name, ...props }: { name: string; value?: Fruit | null; onValueChange?: (value: Fruit | null) => void; defaultValue?: Fruit; modal?: boolean; limit?: number; openOnInputClick?: boolean }) {
  return (
    <Combobox items={fruits} {...(props as object)}>
      <ComboboxInput aria-label={name} placeholder="Pick a fruit" />
      <ComboboxContent>
        <ComboboxEmpty>No fruit found.</ComboboxEmpty>
        <ComboboxList>
          {(item: Fruit) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

function Controlled() {
  const [value, setValue] = React.useState<Fruit | null>(fruits[2])
  return <Fruit name="Controlled fruit" value={value} onValueChange={setValue} />
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function ComboboxKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <ComboboxDemo key="demo" />],
    ["multiple", <ComboboxMultiple key="multiple" />],
    ["groups", <ComboboxGroups key="groups" />],
    ["sizes", <ComboboxSizes key="sizes" />],
    ["auto highlight", <ComboboxAutoHighlight key="auto-highlight" />],
    ["field buttons", <ComboboxFieldButtons key="field-buttons" />],
    ["invalid", <ComboboxInvalid key="invalid" />],
    ["disabled", <ComboboxDisabled key="disabled" />],
    ["read-only", <ComboboxReadOnly key="read-only" />],
    ["controlled", <Controlled key="controlled" />],
    ["modal", <Fruit key="modal" name="Fruit, modal" modal defaultValue={fruits[0]} />],
    ["limit", <Fruit key="limit" name="Fruit, two at most" limit={2} />],
    ["no open on click", <Fruit key="no-open" name="Fruit, opens as you type" openOnInputClick={false} />],
    [
      "right to left",
      <DirectionProvider key="rtl" direction="rtl">
        <div dir="rtl" lang="ar">
          <Fruit name="الفاكهة" defaultValue={fruits[0]} />
        </div>
      </DirectionProvider>,
    ],
  ]
  return (
    <div className="flex flex-col gap-12">
      {variants.map(([name, node]) => (
        <section key={name} aria-label={name} data-variant={name}>
          {node}
        </section>
      ))}
    </div>
  )
}
