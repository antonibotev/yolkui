import Link from "next/link"

import { Pagination } from "@/components/ui/pagination"

/**
 * A router's link for every page, so a page changes without a reload. The link
 * takes its address from href, so this works in a server page too.
 */
export default function PaginationRouter() {
  return (
    <Pagination
      aria-label="Changelog pages"
      page={1}
      total={5}
      href="?page={page}"
      renderLink={<Link href="" scroll={false} />}
    />
  )
}
