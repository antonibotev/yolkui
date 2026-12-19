import { Skeleton } from "@/components/ui/skeleton"

const rows = ["first", "second", "third", "fourth"]

/** Rows of a table that is loading: a name that fills the row, then two short cells. */
export default function SkeletonTable() {
  return (
    <div aria-busy="true" className="flex w-full max-w-sm flex-col gap-3">
      <span className="sr-only">Loading invoices</span>
      {rows.map((row) => (
        <div key={row} className="flex items-center gap-4">
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-12" />
        </div>
      ))}
    </div>
  )
}
