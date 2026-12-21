"use client"

import * as React from "react"

import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command"

/** A command list inside a form the browser really submits. */
export function CommandFixture() {
  const [sent, setSent] = React.useState(0)
  const [ran, setRan] = React.useState("")
  return (
    <form
      className="flex flex-col items-start gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        setSent((count) => count + 1)
      }}
    >
      <Command label="Fruit" className="shadow-(--popover-shadow) ring-1 ring-hairline">
        <CommandInput placeholder="Search fruit…" />
        <CommandList>
          <CommandEmpty>No fruit found.</CommandEmpty>
          {["Apple", "Banana", "Cherry"].map((fruit) => (
            <CommandItem key={fruit} onSelect={setRan}>
              {fruit}
            </CommandItem>
          ))}
        </CommandList>
      </Command>
      <button type="submit">Send</button>
      <output aria-label="Ran">{ran}</output>
      <output aria-label="Times sent">{sent}</output>
    </form>
  )
}
