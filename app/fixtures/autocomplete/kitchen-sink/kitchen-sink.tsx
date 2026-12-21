"use client"

import * as React from "react"

import AutocompleteAsync from "@/components/examples/autocomplete-async"
import AutocompleteDemo from "@/components/examples/autocomplete-demo"
import AutocompleteGroups from "@/components/examples/autocomplete-groups"
import AutocompleteIcon from "@/components/examples/autocomplete-icon"
import AutocompleteInline from "@/components/examples/autocomplete-inline"
import AutocompleteRtl from "@/components/examples/autocomplete-rtl"
import AutocompleteStates from "@/components/examples/autocomplete-states"

/** Every variant on one page: the docs examples and the props they leave out. */
export function AutocompleteKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["async", <AutocompleteAsync key="autocomplete-async" />],
    ["demo", <AutocompleteDemo key="autocomplete-demo" />],
    ["groups", <AutocompleteGroups key="autocomplete-groups" />],
    ["icon", <AutocompleteIcon key="autocomplete-icon" />],
    ["inline", <AutocompleteInline key="autocomplete-inline" />],
    ["rtl", <AutocompleteRtl key="autocomplete-rtl" />],
    ["states", <AutocompleteStates key="autocomplete-states" />],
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
