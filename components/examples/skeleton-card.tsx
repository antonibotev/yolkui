import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

/** The card is real and its content waits, so nothing moves when the content arrives. */
export default function SkeletonCard() {
  return (
    <Card aria-busy="true" className="w-full max-w-xs">
      <CardHeader>
        <span className="sr-only">Loading project</span>
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
      </CardHeader>
      <CardContent>
        <Skeleton className="aspect-video w-full rounded-lg" />
      </CardContent>
    </Card>
  )
}
