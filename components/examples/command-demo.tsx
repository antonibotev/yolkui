"use client"

import * as React from "react"
import { Calculator, Calendar, CreditCard, Settings, Smile, User } from "lucide-react"

import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut } from "@/components/ui/command"

/** A command list that is always in view: type to narrow it, the arrow keys to move, Enter to run. */
export default function CommandDemo() {
  const [last, setLast] = React.useState<string | null>(null)

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Command label="Commands" className="shadow-(--popover-shadow) ring-1 ring-hairline">
        <CommandInput placeholder="Type a command or search…" />
        <CommandList>
          <CommandEmpty>No command found.</CommandEmpty>
          <CommandGroup heading="Suggestions">
            <CommandItem onSelect={setLast}>
              <Calendar />
              Calendar
            </CommandItem>
            <CommandItem onSelect={setLast} keywords={["emoticon", "face"]}>
              <Smile />
              Search emoji
            </CommandItem>
            <CommandItem onSelect={setLast} disabled>
              <Calculator />
              Calculator
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Settings">
            <CommandItem value="Profile" onSelect={setLast}>
              <User />
              Profile
              <CommandShortcut>⌘P</CommandShortcut>
            </CommandItem>
            <CommandItem value="Billing" onSelect={setLast}>
              <CreditCard />
              Billing
              <CommandShortcut>⌘B</CommandShortcut>
            </CommandItem>
            <CommandItem value="Settings" onSelect={setLast} keywords={["preferences"]}>
              <Settings />
              Settings
              <CommandShortcut>⌘,</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
      <p role="status" className="font-sans text-body-sm text-muted-foreground">
        {last ? `Ran: ${last}` : "Nothing run yet."}
      </p>
    </div>
  )
}
