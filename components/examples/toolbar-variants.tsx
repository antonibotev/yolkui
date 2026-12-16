import { Bold, Italic, Link, Underline } from "lucide-react"
import { Toolbar, ToolbarButton, ToolbarSeparator, ToolbarToggle } from "@/components/ui/toolbar"

/**
 * variant="outline" draws the bar with the outline Button's edge; variant="soft"
 * raises it, for a toolbar that floats over content. The items are the same.
 */
export default function ToolbarVariants() {
  return (
    <div className="flex flex-col items-start gap-6">
      <Toolbar variant="outline" aria-label="Formatting, outline">
        <ToolbarToggle aria-label="Bold" defaultPressed>
          <Bold />
        </ToolbarToggle>
        <ToolbarToggle aria-label="Italic">
          <Italic />
        </ToolbarToggle>
        <ToolbarToggle aria-label="Underline">
          <Underline />
        </ToolbarToggle>
        <ToolbarSeparator />
        <ToolbarButton size="icon" aria-label="Insert link">
          <Link />
        </ToolbarButton>
      </Toolbar>
      <Toolbar variant="soft" aria-label="Formatting, soft">
        <ToolbarToggle aria-label="Bold" defaultPressed>
          <Bold />
        </ToolbarToggle>
        <ToolbarToggle aria-label="Italic">
          <Italic />
        </ToolbarToggle>
        <ToolbarToggle aria-label="Underline">
          <Underline />
        </ToolbarToggle>
        <ToolbarSeparator />
        <ToolbarButton size="icon" aria-label="Insert link">
          <Link />
        </ToolbarButton>
      </Toolbar>
    </div>
  )
}
