import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"

/** A mail layout: folders beside a list, and the list above the message. Drag a line, or focus it and press the arrow keys. */
export default function ResizableDemo() {
  return (
    <div className="h-72 w-full max-w-xl overflow-hidden rounded-lg border border-border">
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel defaultSize="30%" minSize="20%">
          <div className="flex h-full items-center justify-center p-4 text-body-sm text-muted-foreground">Folders</div>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize folders" />
        <ResizablePanel>
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel defaultSize="40%" minSize="20%">
              <div className="flex h-full items-center justify-center p-4 text-body-sm text-muted-foreground">Inbox</div>
            </ResizablePanel>
            <ResizableHandle aria-label="Resize inbox" />
            <ResizablePanel minSize="20%">
              <div className="flex h-full items-center justify-center p-4 text-body-sm text-muted-foreground">Message</div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
