"use client"

import * as React from "react"

import ListboxDemo from "@/components/examples/listbox-demo"
import ListboxDisabled from "@/components/examples/listbox-disabled"
import ListboxForm from "@/components/examples/listbox-form"
import ListboxGroups from "@/components/examples/listbox-groups"
import ListboxIcons from "@/components/examples/listbox-icons"
import ListboxMultiple from "@/components/examples/listbox-multiple"
import ListboxRtl from "@/components/examples/listbox-rtl"
import ListboxScroll from "@/components/examples/listbox-scroll"

/** Every variant on one page: the docs examples and the props they leave out. */
export function ListboxKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <ListboxDemo key="listbox-demo" />],
    ["disabled", <ListboxDisabled key="listbox-disabled" />],
    ["form", <ListboxForm key="listbox-form" />],
    ["groups", <ListboxGroups key="listbox-groups" />],
    ["icons", <ListboxIcons key="listbox-icons" />],
    ["multiple", <ListboxMultiple key="listbox-multiple" />],
    ["rtl", <ListboxRtl key="listbox-rtl" />],
    ["scroll", <ListboxScroll key="listbox-scroll" />],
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
