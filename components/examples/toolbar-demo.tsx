import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Link, MessageCircle, Underline } from "lucide-react"
import {
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from "@/components/ui/toolbar"

/**
 * Toggle groups, buttons and separators in one row. Tab enters the toolbar once;
 * the arrow keys move across every item. Name it with aria-label.
 */
export default function ToolbarDemo() {
  return (
    <Toolbar aria-label="Text formatting">
      <ToolbarToggleGroup multiple aria-label="Style" defaultValue={["bold"]}>
        <ToolbarToggleItem value="bold" aria-label="Bold">
          <Bold />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="italic" aria-label="Italic">
          <Italic />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="underline" aria-label="Underline">
          <Underline />
        </ToolbarToggleItem>
      </ToolbarToggleGroup>
      <ToolbarSeparator />
      <ToolbarToggleGroup aria-label="Alignment" defaultValue={["left"]}>
        <ToolbarToggleItem value="left" aria-label="Align left">
          <AlignLeft />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="center" aria-label="Align center">
          <AlignCenter />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="right" aria-label="Align right">
          <AlignRight />
        </ToolbarToggleItem>
      </ToolbarToggleGroup>
      <ToolbarSeparator />
      <ToolbarButton size="icon" aria-label="Insert link">
        <Link />
      </ToolbarButton>
      <ToolbarButton>
        <MessageCircle />
        Comment
      </ToolbarButton>
    </Toolbar>
  )
}
