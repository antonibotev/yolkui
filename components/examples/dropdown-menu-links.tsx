import { BookOpen, ChevronDown, Palette, Terminal } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

/**
 * Items that go somewhere are links: a real <a>, so Cmd/Ctrl-click and "Open in new
 * tab" work. With a router, render its link: render={<Link href="/docs/cli" />}.
 */
export default function DropdownMenuLinks() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        Guides
        <ChevronDown />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLinkItem href="/docs/installation">
          <BookOpen />
          Installation
        </DropdownMenuLinkItem>
        <DropdownMenuLinkItem href="/docs/cli">
          <Terminal />
          CLI
        </DropdownMenuLinkItem>
        <DropdownMenuLinkItem href="/docs/theming">
          <Palette />
          Theming
        </DropdownMenuLinkItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
