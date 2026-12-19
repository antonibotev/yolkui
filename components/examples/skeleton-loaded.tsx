"use client"

import * as React from "react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

/**
 * The skeleton has the size of the content, so the swap moves nothing. The region
 * is aria-busy while it loads, and the status line tells a screen reader when the
 * content has arrived.
 */
export default function SkeletonLoaded() {
  const [loading, setLoading] = React.useState(true)

  return (
    <div className="flex flex-col items-start gap-4">
      <div aria-busy={loading} className="flex h-10 items-center gap-3">
        {loading ? (
          <>
            <Skeleton className="size-10 shrink-0 rounded-full" />
            <div className="flex flex-col gap-1">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-4 w-40" />
            </div>
          </>
        ) : (
          <>
            <Avatar size="lg">
              <AvatarFallback>MC</AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-1 font-sans text-label">
              <span className="font-medium text-foreground">Maya Chen</span>
              <span className="text-caption text-muted-foreground">maya@example.com</span>
            </div>
          </>
        )}
      </div>
      <p role="status" className="sr-only">
        {loading ? "Loading profile" : "Profile loaded"}
      </p>
      <Button variant="outline" size="sm" onClick={() => setLoading((value) => !value)}>
        {loading ? "Show the content" : "Show the skeleton"}
      </Button>
    </div>
  )
}
