import { Eraser, Hand, MousePointer2, Pencil, Undo2 } from "lucide-react"
import { Toolbar, ToolbarButton, ToolbarSeparator, ToolbarToggleGroup, ToolbarToggleItem } from "@/components/ui/toolbar"

/**
 * orientation="vertical" stacks the items; the arrow keys go up and down and the
 * separators turn horizontal. size sets every item's size.
 */
export default function ToolbarVertical() {
  return (
    <Toolbar orientation="vertical" variant="outline" size="sm" aria-label="Canvas tools">
      <ToolbarToggleGroup aria-label="Tool" defaultValue={["select"]}>
        <ToolbarToggleItem value="select" aria-label="Select">
          <MousePointer2 />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="hand" aria-label="Hand">
          <Hand />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="pencil" aria-label="Pencil">
          <Pencil />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="eraser" aria-label="Eraser">
          <Eraser />
        </ToolbarToggleItem>
      </ToolbarToggleGroup>
      <ToolbarSeparator />
      <ToolbarButton size="icon" aria-label="Undo">
        <Undo2 />
      </ToolbarButton>
    </Toolbar>
  )
}
