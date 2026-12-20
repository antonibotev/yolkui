import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"

/** withHandle draws a grip in the middle of the line, so the line reads as something to drag. */
export default function ResizableHandleExample() {
  return (
    <div className="h-48 w-full max-w-xl overflow-hidden rounded-lg border border-border">
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel defaultSize="30%" minSize="15%">
          <div className="flex h-full items-center justify-center p-4 text-body-sm text-muted-foreground">Sidebar</div>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize sidebar" />
        <ResizablePanel minSize="30%">
          <div className="flex h-full items-center justify-center p-4 text-body-sm text-muted-foreground">Content</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
