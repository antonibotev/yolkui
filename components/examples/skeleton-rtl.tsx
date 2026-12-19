import { Skeleton } from "@/components/ui/skeleton"

/** Under dir="rtl" the avatar sits on the right and the lines start from it. The hidden text is Arabic (lang="ar"), as in a real RTL app. */
export default function SkeletonRtl() {
  return (
    <div dir="rtl" lang="ar" aria-busy="true" className="flex items-center gap-3">
      {/* "Loading profile" */}
      <span className="sr-only">جارٍ تحميل الملف الشخصي</span>
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-4 w-56 max-w-full" />
      </div>
    </div>
  )
}
