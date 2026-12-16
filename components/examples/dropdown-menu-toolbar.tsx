import { Bold, Code, Ellipsis, Italic, RemoveFormatting, Strikethrough, Underline } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from "@/components/ui/toolbar"

/**
 * A menu button in a toolbar: it stays in the toolbar's arrow order, and ArrowDown or
 * Enter opens it. At the end of the bar the menu aligns to the end.
 */
export default function DropdownMenuToolbar() {
  return (
    <Toolbar variant="outline" aria-label="Formatting">
      <ToolbarToggleGroup multiple aria-label="Style">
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
      <DropdownMenu>
        <DropdownMenuTrigger render={<ToolbarButton size="icon" aria-label="More formatting" />}>
          <Ellipsis />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>
            <Strikethrough />
            Strikethrough
            <DropdownMenuShortcut>⇧⌘X</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Code />
            Code
            <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <RemoveFormatting />
            Clear formatting
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Toolbar>
  )
}
