import { Pagination } from "@/components/ui/pagination"

/** In a narrow place on a wide screen: five places and arrows without words. */
export default function PaginationCompact() {
  return (
    <div className="w-full max-w-80 rounded-xl px-1.5 py-4 sm:ring-1 sm:ring-hairline">
      <Pagination aria-label="Comments pages" compact defaultPage={10} total={20} />
    </div>
  )
}
