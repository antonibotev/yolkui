import { Pagination } from "@/components/ui/pagination"

/**
 * Pages that live in the address: each number is a real link, so it opens in a new
 * tab and a search engine can follow it. {page} stands for the number.
 */
export default function PaginationLinks() {
  return <Pagination aria-label="Articles pages" page={2} total={8} href="?page={page}" />
}
