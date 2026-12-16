import { Copy, Ellipsis, FileText, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const files = [
  { name: "Q3 report.pdf", size: "2.4 MB" },
  { name: "Invoice 0142.pdf", size: "180 KB" },
  { name: "Brand guidelines.pdf", size: "12 MB" },
]

/**
 * Each row opens its menu on a right click or a long press, and the same actions sit
 * behind a visible button, so nobody has to know the gesture (a phone shows no hint).
 */
export default function ContextMenuList() {
  return (
    <ul aria-label="Files" className="flex w-full max-w-sm flex-col rounded-xl p-1 ring-1 ring-hairline">
      {files.map((file) => (
        <li key={file.name}>
          <ContextMenu>
            <ContextMenuTrigger className="flex h-11 items-center gap-2 rounded-lg ps-3 pe-1.5 md:h-10">
              <FileText aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" strokeWidth={2.25} />
              <span className="min-w-0 flex-1 truncate text-body md:text-body-sm">{file.name}</span>
              <span className="font-mono text-caption text-muted-foreground">{file.size}</span>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${file.name}`} />}
                >
                  <Ellipsis />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem>
                    <Pencil />
                    Rename
                    <DropdownMenuShortcut>F2</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Copy />
                    Duplicate
                    <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive">
                    <Trash2 />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </ContextMenuTrigger>
            <ContextMenuContent aria-label={file.name} className="w-48">
              <ContextMenuItem>
                <Pencil />
                Rename
                <ContextMenuShortcut>F2</ContextMenuShortcut>
              </ContextMenuItem>
              <ContextMenuItem>
                <Copy />
                Duplicate
                <ContextMenuShortcut>⌘D</ContextMenuShortcut>
              </ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem variant="destructive">
                <Trash2 />
                Delete
              </ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        </li>
      ))}
    </ul>
  )
}
