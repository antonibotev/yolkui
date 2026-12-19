import { Search } from "lucide-react"

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

/** The shortcut that focuses a search field, at its end. The page handles the keys itself. */
export default function KbdInputGroup() {
  return (
    <InputGroup className="w-full max-w-xs">
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <InputGroupInput type="search" aria-label="Search" aria-keyshortcuts="Control+K" placeholder="Search…" />
      <InputGroupAddon align="inline-end">
        <KbdGroup>
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </InputGroupAddon>
    </InputGroup>
  )
}
