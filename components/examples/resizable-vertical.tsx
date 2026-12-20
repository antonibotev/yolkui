import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"

/** orientation="vertical" stacks the panels; the line between them moves up and down. */
export default function ResizableVertical() {
  return (
    <div className="h-64 w-full max-w-sm overflow-hidden rounded-lg border border-border">
      <ResizablePanelGroup orientation="vertical">
        <ResizablePanel defaultSize="35%" minSize="20%">
          <div className="flex h-full items-center justify-center p-4 text-body-sm text-muted-foreground">Editor</div>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize editor" />
        <ResizablePanel minSize="20%">
          <div className="flex h-full items-center justify-center p-4 text-body-sm text-muted-foreground">Terminal</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
