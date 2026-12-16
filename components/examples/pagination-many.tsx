import { Pagination } from "@/components/ui/pagination"

/**
 * The first and last page always stay, and dots stand for the pages left out.
 * siblings sets how many pages show on each side of the current one: 1 by default
 * (seven places), 2 here (nine).
 */
export default function PaginationMany() {
  return (
    <div className="flex flex-col items-center gap-4">
      <Pagination aria-label="Search results pages" defaultPage={10} total={20} />
      <Pagination aria-label="Search results pages, wider" defaultPage={10} total={20} siblings={2} />
    </div>
  )
}
