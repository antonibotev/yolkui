"use client"

import * as React from "react"

import { Listbox, ListboxItem, ListboxItemIndicator } from "@/components/ui/listbox"

const toppings = ["Mushrooms", "Olives", "Peppers", "Onions", "Basil"]

/** `multiple`: a press or Space turns an option on and off, Shift with a press chooses a range, and Ctrl or Command with A chooses all. The arrow keys only move. */
export default function ListboxMultiple() {
  const [value, setValue] = React.useState(["Mushrooms", "Basil"])
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Listbox aria-label="Toppings" multiple value={value} onValueChange={setValue}>
        {toppings.map((topping) => (
          <ListboxItem key={topping} value={topping}>
            {topping}
            <ListboxItemIndicator />
          </ListboxItem>
        ))}
      </Listbox>
      <p aria-live="polite" className="text-body-sm text-muted-foreground">
        {value.length ? `Chosen: ${value.join(", ")}` : "Nothing chosen"}
      </p>
    </div>
  )
}
