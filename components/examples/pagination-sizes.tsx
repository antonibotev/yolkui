"use client"

import * as React from "react"

import { Pagination } from "@/components/ui/pagination"

/** Button's four sizes: 28, 32, 36 and 40 high. */
export default function PaginationSizes() {
  const [page, setPage] = React.useState(3)
  return (
    <div className="flex w-full flex-col gap-6">
      <Pagination aria-label="Extra small pages" size="xs" page={page} total={12} onPageChange={setPage} />
      <Pagination aria-label="Small pages" size="sm" page={page} total={12} onPageChange={setPage} />
      <Pagination aria-label="Default pages" page={page} total={12} onPageChange={setPage} />
      <Pagination aria-label="Large pages" size="lg" page={page} total={12} onPageChange={setPage} />
    </div>
  )
}
