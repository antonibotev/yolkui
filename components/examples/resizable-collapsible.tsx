"use client"

import * as React from "react"

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"

/** Drag the line toward the start: under half of its smallest size the sidebar snaps shut to a 48px rail, and Enter on the line opens it again. A panel narrower than its 20% minimum can only be the rail, which is how onResize tells. */
export default function ResizableCollapsible() {
  const [collapsed, setCollapsed] = React.useState(false)
  return (
    <div className="h-48 w-full max-w-xl overflow-hidden rounded-lg border border-border">
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel defaultSize="30%" minSize="20%" collapsible collapsedSize={48} onResize={(size) => setCollapsed(size.asPercentage < 20)}>
          <div className="flex h-full items-center justify-center p-4 text-body-sm text-muted-foreground">{collapsed ? "···" : "Sidebar"}</div>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize sidebar" />
        <ResizablePanel>
          <div className="flex h-full items-center justify-center p-4 text-body-sm text-muted-foreground">Content</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
