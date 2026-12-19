import { Search } from "lucide-react"

import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"

/** A missing page: no media, and a search field as the way out. */
export default function EmptyInputGroup() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle render={<h3 />}>Page not found</EmptyTitle>
        <EmptyDescription>The page you are looking for does not exist. Try a search.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <InputGroup className="w-full max-w-xs">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput type="search" aria-label="Search the site" placeholder="Search pages…" />
        </InputGroup>
        <EmptyDescription>
          Need help? <a href="#">Contact support</a>
        </EmptyDescription>
      </EmptyContent>
    </Empty>
  )
}
