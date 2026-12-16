import { Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupSeparator } from "@/components/ui/button-group"
import { Input } from "@/components/ui/input"

/** A pill field or button rounds the whole group. */
export default function ButtonGroupPill() {
  return (
    <div className="grid w-full max-w-md gap-4">
      <ButtonGroup aria-label="Pill search" className="w-full">
        <Input shape="pill" type="search" aria-label="Search" placeholder="Search components…" leading={<Search />} />
        <ButtonGroupSeparator />
        <Button variant="soft" shape="pill">
          Search
        </Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Pill tag" className="w-full">
        <Input shape="pill" aria-label="Tag" placeholder="design-system" />
        <Button variant="accent-soft" shape="pill">
          Add tag
        </Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Pill clipboard">
        <Button variant="soft" shape="pill">
          Copy
        </Button>
        <ButtonGroupSeparator />
        <Button variant="soft" shape="pill">
          Paste
        </Button>
      </ButtonGroup>
    </div>
  )
}
