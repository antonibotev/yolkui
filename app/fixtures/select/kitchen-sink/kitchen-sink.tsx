"use client"

import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"

import SelectBelow from "@/components/examples/select-below"
import SelectDemo from "@/components/examples/select-demo"
import SelectDisabled from "@/components/examples/select-disabled"
import SelectGroup from "@/components/examples/select-group"
import SelectGroups from "@/components/examples/select-groups"
import SelectInvalid from "@/components/examples/select-invalid"
import SelectMultiple from "@/components/examples/select-multiple"
import SelectObjects from "@/components/examples/select-objects"
import SelectReadOnly from "@/components/examples/select-read-only"
import SelectScrollable from "@/components/examples/select-scrollable"
import SelectSizes from "@/components/examples/select-sizes"
import SelectVariants from "@/components/examples/select-variants"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const fruits = ["Apple", "Banana", "Cherry"].map((label) => ({ label, value: label.toLowerCase() }))

/** One select named after the variant, so no two on the page share a name. */
function Fruit({
  name,
  contentProps,
  ...props
}: {
  name: string
  contentProps?: Partial<React.ComponentProps<typeof SelectContent>>
  value?: string | null
  onValueChange?: (value: string | null) => void
  defaultValue?: string | string[]
  multiple?: boolean
  modal?: boolean
  highlightItemOnHover?: boolean
}) {
  return (
    <Select items={fruits} {...(props as object)}>
      <SelectTrigger aria-label={name}>
        <SelectValue placeholder="Pick a fruit" />
      </SelectTrigger>
      <SelectContent {...contentProps}>
        {fruits.map((fruit) => (
          <SelectItem key={fruit.value} value={fruit.value}>
            {fruit.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function Controlled() {
  const [value, setValue] = React.useState<string | null>("cherry")
  return <Fruit name="Controlled fruit" value={value} onValueChange={setValue} />
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function SelectKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <SelectDemo key="demo" />],
    ["variants", <SelectVariants key="variants" />],
    ["sizes", <SelectSizes key="sizes" />],
    ["groups", <SelectGroups key="groups" />],
    ["scrollable", <SelectScrollable key="scrollable" />],
    ["multiple", <SelectMultiple key="multiple" />],
    ["objects", <SelectObjects key="objects" />],
    ["below", <SelectBelow key="below" />],
    ["read-only", <SelectReadOnly key="read-only" />],
    ["invalid", <SelectInvalid key="invalid" />],
    ["disabled", <SelectDisabled key="disabled" />],
    ["button group", <SelectGroup key="button-group" />],
    ["controlled", <Controlled key="controlled" />],
    ["multiple, nothing chosen", <Fruit key="multiple-none" name="Fruit, several" multiple defaultValue={[]} />],
    ["not modal", <Fruit key="not-modal" name="Fruit, not modal" modal={false} defaultValue="apple" />],
    ["above", <Fruit key="above" name="Fruit, above" defaultValue="apple" contentProps={{ alignItemWithTrigger: false, side: "top", align: "end" }} />],
    [
      "right to left",
      <DirectionProvider key="rtl" direction="rtl">
        <div dir="rtl" lang="ar">
          <Fruit name="الفاكهة" defaultValue="apple" contentProps={{ alignItemWithTrigger: false }} />
        </div>
      </DirectionProvider>,
    ],
    ["no hover highlight", <Fruit key="no-hover" name="Fruit, no hover" highlightItemOnHover={false} defaultValue="banana" />],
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
