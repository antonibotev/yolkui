"use client"

import * as React from "react"

import { Pagination } from "@/components/ui/pagination"

const perPage = 20
const rows = 187

/** Under a table: what is shown at the start, the pages at the end. */
export default function PaginationSummary() {
  const [page, setPage] = React.useState(2)
  const total = Math.ceil(rows / perPage)
  const first = (page - 1) * perPage + 1
  const last = Math.min(page * perPage, rows)
  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <p className="text-body-sm text-muted-foreground">
        Showing {first}–{last} of {rows} invoices
      </p>
      <Pagination
        aria-label="Invoices pages"
        className="mx-0 w-auto"
        size="sm"
        page={page}
        total={total}
        onPageChange={setPage}
      />
    </div>
  )
}
