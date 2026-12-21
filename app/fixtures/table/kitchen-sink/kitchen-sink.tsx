"use client"

import * as React from "react"

import TableActions from "@/components/examples/table-actions"
import TableDemo from "@/components/examples/table-demo"
import TableFooter from "@/components/examples/table-footer"
import TableRtl from "@/components/examples/table-rtl"
import TableScroll from "@/components/examples/table-scroll"
import TableSelection from "@/components/examples/table-selection"
import TableSort from "@/components/examples/table-sort"

/** Every variant on one page: the docs examples and the props they leave out. */
export function TableKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["actions", <TableActions key="table-actions" />],
    ["demo", <TableDemo key="table-demo" />],
    ["footer", <TableFooter key="table-footer" />],
    ["rtl", <TableRtl key="table-rtl" />],
    ["scroll", <TableScroll key="table-scroll" />],
    ["selection", <TableSelection key="table-selection" />],
    ["sort", <TableSort key="table-sort" />],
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
