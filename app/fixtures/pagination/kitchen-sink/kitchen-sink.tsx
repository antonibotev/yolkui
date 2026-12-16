"use client"

import * as React from "react"

import PaginationCompact from "@/components/examples/pagination-compact"
import PaginationDemo from "@/components/examples/pagination-demo"
import PaginationLinks from "@/components/examples/pagination-links"
import PaginationMany from "@/components/examples/pagination-many"
import PaginationParts from "@/components/examples/pagination-parts"
import PaginationRouter from "@/components/examples/pagination-router"
import PaginationRtl from "@/components/examples/pagination-rtl"
import PaginationSizes from "@/components/examples/pagination-sizes"
import PaginationSummary from "@/components/examples/pagination-summary"
import { Pagination } from "@/components/ui/pagination"

function Controlled() {
  const [page, setPage] = React.useState(2)
  return (
    <div className="flex flex-col items-center gap-3">
      <Pagination aria-label="Controlled pages" page={page} total={4} onPageChange={setPage} />
      <output data-testid="controlled-page">{page}</output>
    </div>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function PaginationKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <PaginationDemo key="demo" />],
    ["links", <PaginationLinks key="links" />],
    ["many", <PaginationMany key="many" />],
    ["sizes", <PaginationSizes key="sizes" />],
    ["summary", <PaginationSummary key="summary" />],
    ["compact", <PaginationCompact key="compact" />],
    ["router", <PaginationRouter key="router" />],
    ["parts", <PaginationParts key="parts" />],
    ["rtl", <PaginationRtl key="rtl" />],
    ["controlled", <Controlled key="controlled" />],
    ["few pages", <Pagination key="few" aria-label="Short list pages" defaultPage={1} total={3} />],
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
