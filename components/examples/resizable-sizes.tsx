import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"

/** The first panel starts at 25% and stays between 20% and 40% of the group. The line stops at both limits. */
export default function ResizableSizes() {
  return (
    <div className="h-48 w-full max-w-xl overflow-hidden rounded-lg border border-border">
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel defaultSize="25%" minSize="20%" maxSize="40%">
          <div className="flex h-full items-center justify-center p-4 text-body-sm text-muted-foreground">20% to 40%</div>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize filters" />
        <ResizablePanel>
          <div className="flex h-full items-center justify-center p-4 text-body-sm text-muted-foreground">Results</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
