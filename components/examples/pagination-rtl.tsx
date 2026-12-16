"use client"

import * as React from "react"

import { Pagination } from "@/components/ui/pagination"

/**
 * In a right-to-left page the row starts at the right and the chevrons turn
 * around on their own. The text is Arabic (lang="ar"), as in a real RTL app.
 */
export default function PaginationRtl() {
  const [page, setPage] = React.useState(3)
  return (
    <Pagination
      dir="rtl"
      lang="ar"
      // Pagination · Previous · Next · Go to previous page · Go to next page · Page n
      aria-label="ترقيم الصفحات"
      previousText="السابقة"
      nextText="التالية"
      previousLabel="الانتقال إلى الصفحة السابقة"
      nextLabel="الانتقال إلى الصفحة التالية"
      getPageLabel={(n) => `الصفحة ${n}`}
      page={page}
      total={9}
      onPageChange={setPage}
    />
  )
}
