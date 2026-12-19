import { Bell, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

/** A muted fill sets the empty state apart from the page with no edge. */
export default function EmptyBackground() {
  return (
    <Empty className="bg-muted">
      <EmptyHeader>
        <EmptyMedia variant="icon" className="bg-background">
          <Bell />
        </EmptyMedia>
        <EmptyTitle render={<h3 />}>No notifications</EmptyTitle>
        <EmptyDescription>You are all caught up. New notifications show up here.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" size="sm">
          <RefreshCw />
          Refresh
        </Button>
      </EmptyContent>
    </Empty>
  )
}
