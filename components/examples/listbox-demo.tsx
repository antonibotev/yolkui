import { Listbox, ListboxItem, ListboxItemIndicator } from "@/components/ui/listbox"

const plans = ["Free", "Pro", "Team", "Enterprise"]

/** One choice from a list that stays in view. Press an option, or focus the list and use the arrow keys: the choice follows them. */
export default function ListboxDemo() {
  return (
    <Listbox aria-label="Plan" defaultValue="Pro" className="max-w-xs">
      {plans.map((plan) => (
        <ListboxItem key={plan} value={plan}>
          {plan}
          <ListboxItemIndicator />
        </ListboxItem>
      ))}
    </Listbox>
  )
}
