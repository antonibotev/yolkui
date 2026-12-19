import { Skeleton } from "@/components/ui/skeleton"

/** Lines of a paragraph: the last one shorter, as real text ends. */
export default function SkeletonText() {
  return (
    <div aria-busy="true" className="flex w-full max-w-sm flex-col gap-2">
      <span className="sr-only">Loading article</span>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-3/4" />
    </div>
  )
}
