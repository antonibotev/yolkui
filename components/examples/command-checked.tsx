"use client"

import * as React from "react"

import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"

const zones = ["Berlin (CET)", "Chicago (CST)", "London (GMT)", "Los Angeles (PST)", "New York (EST)", "Singapore (SGT)", "Tokyo (JST)"]

/** data-checked marks the current choice with a check: a list to pick one of, with a search above it. */
export default function CommandChecked() {
  const [zone, setZone] = React.useState("London (GMT)")

  return (
    <Command label="Time zone" className="w-full max-w-xs shadow-(--popover-shadow) ring-1 ring-hairline">
      <CommandInput placeholder="Search time zones…" />
      <CommandList className="max-h-48">
        <CommandEmpty>No time zone found.</CommandEmpty>
        <CommandGroup>
          {zones.map((name) => (
            <CommandItem key={name} onSelect={setZone} data-checked={name === zone} aria-selected={name === zone}>
              {name}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  )
}
