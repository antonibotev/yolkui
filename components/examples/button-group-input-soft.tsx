import { ArrowRight, ListFilter, Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupSeparator } from "@/components/ui/button-group"
import { Input } from "@/components/ui/input"

/** Beside a soft button the field hands its ring to the group; a separator draws the seam. */
export default function ButtonGroupInputSoft() {
  return (
    <div className="grid w-full max-w-md gap-4">
      <ButtonGroup aria-label="Send" className="w-full">
        <Input aria-label="Message" placeholder="Write a message…" />
        <ButtonGroupSeparator />
        <Button variant="soft" size="icon" aria-label="Send">
          <ArrowRight />
        </Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Add tag" className="w-full">
        <Input aria-label="Tag" placeholder="design-system" />
        <Button variant="accent-soft">Add tag</Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Referral" className="w-full">
        <Input aria-label="Referral code" placeholder="YOLK-2026" />
        <Button variant="brand-soft">Redeem</Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Quantity" className="w-40">
        <Button variant="soft" size="icon" aria-label="Decrease">
          <Minus />
        </Button>
        <ButtonGroupSeparator />
        <Input inputMode="numeric" aria-label="Quantity" defaultValue="1" className="[&_input]:text-center" />
        <ButtonGroupSeparator />
        <Button variant="soft" size="icon" aria-label="Increase">
          <Plus />
        </Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Filter search" className="w-full">
        <Button variant="soft">
          <ListFilter />
          Filter
        </Button>
        <ButtonGroupSeparator />
        <Input type="search" aria-label="Search orders" placeholder="Search orders…" />
      </ButtonGroup>

      <div className="flex flex-col gap-3">
        {(["sm", "default", "lg"] as const).map((size) => (
          <ButtonGroup key={size} aria-label={`Rename, ${size}`} className="w-full">
            <Input size={size} aria-label={`Name, ${size}`} defaultValue={`Field and button, ${size}`} />
            <ButtonGroupSeparator />
            <Button variant="soft" size={size}>
              Save
            </Button>
          </ButtonGroup>
        ))}
      </div>
    </div>
  )
}
