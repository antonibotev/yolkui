import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

/** A disabled handle does not move. It stays in the Tab order, and its Tooltip says why. */
export default function ResizableDisabled() {
  return (
    <div className="h-48 w-full max-w-xl overflow-hidden rounded-lg border border-border">
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel defaultSize="30%">
          <div className="flex h-full items-center justify-center p-4 text-body-sm text-muted-foreground">Sidebar</div>
        </ResizablePanel>
        <Tooltip>
          <TooltipTrigger render={<ResizableHandle withHandle disabled aria-label="Resize sidebar" />} />
          <TooltipContent>Locked while the layout is shared</TooltipContent>
        </Tooltip>
        <ResizablePanel>
          <div className="flex h-full items-center justify-center p-4 text-body-sm text-muted-foreground">Content</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
