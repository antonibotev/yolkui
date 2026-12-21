"use client"

import * as React from "react"

import CollapsibleBasic from "@/components/examples/collapsible-basic"
import CollapsibleControlled from "@/components/examples/collapsible-controlled"
import CollapsibleDemo from "@/components/examples/collapsible-demo"
import CollapsibleDisabled from "@/components/examples/collapsible-disabled"
import CollapsibleFileTree from "@/components/examples/collapsible-file-tree"
import CollapsibleFind from "@/components/examples/collapsible-find"
import CollapsibleRtl from "@/components/examples/collapsible-rtl"
import CollapsibleSettings from "@/components/examples/collapsible-settings"

/** Every variant on one page: the docs examples and the props they leave out. */
export function CollapsibleKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["basic", <CollapsibleBasic key="collapsible-basic" />],
    ["controlled", <CollapsibleControlled key="collapsible-controlled" />],
    ["demo", <CollapsibleDemo key="collapsible-demo" />],
    ["disabled", <CollapsibleDisabled key="collapsible-disabled" />],
    ["file tree", <CollapsibleFileTree key="collapsible-file-tree" />],
    ["find", <CollapsibleFind key="collapsible-find" />],
    ["rtl", <CollapsibleRtl key="collapsible-rtl" />],
    ["settings", <CollapsibleSettings key="collapsible-settings" />],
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
