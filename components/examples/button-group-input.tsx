import { Copy, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupSeparator } from "@/components/ui/button-group"
import { Input } from "@/components/ui/input"

/** A field in a group takes the free width; give the group one (w-full). */
export default function ButtonGroupInput() {
  return (
    <div className="grid w-full max-w-md gap-4">
      <ButtonGroup aria-label="Search" className="w-full">
        <Input type="search" aria-label="Search" placeholder="Search components…" leading={<Search />} />
        <ButtonGroupSeparator />
        <Button variant="soft">Search</Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Newsletter" className="w-full">
        <Input type="email" autoComplete="email" aria-label="Email" placeholder="you@example.com" />
        <Button>Subscribe</Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Invite link" className="w-full">
        <Input readOnly aria-label="Invite link" defaultValue="https://yolkui.com/invite/8f3k2" />
        <ButtonGroupSeparator />
        <Button variant="soft">
          <Copy />
          Copy
        </Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Promo code" className="w-full">
        <Input aria-label="Promo code" placeholder="PROMO2026" />
        <ButtonGroupSeparator />
        <Button variant="soft">Apply</Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Invalid promo code" className="w-full">
        <Input aria-label="Invalid promo code" aria-invalid defaultValue="EXPIRED" />
        <ButtonGroupSeparator />
        <Button variant="soft">Apply</Button>
      </ButtonGroup>
    </div>
  )
}
