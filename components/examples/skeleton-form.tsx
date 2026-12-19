import { Skeleton } from "@/components/ui/skeleton"

/** Each block has the height of what replaces it: a 14px label, a 36px field, a 36px button. */
export default function SkeletonForm() {
  return (
    <div aria-busy="true" className="flex w-full max-w-xs flex-col gap-6">
      <span className="sr-only">Loading form</span>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-9 w-full rounded-lg" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-9 w-full rounded-lg" />
      </div>
      <Skeleton className="h-9 w-24 rounded-lg" />
    </div>
  )
}
