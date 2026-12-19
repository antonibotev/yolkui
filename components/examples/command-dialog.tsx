"use client"

import * as React from "react"
import { FileText, LayoutDashboard, Moon, Sun } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

/**
 * The palette over the page: a button opens it, and so does Ctrl+J or ⌘J (this
 * site keeps Ctrl+K for its own search). An item runs its command and closes the
 * dialog.
 */
export default function CommandDialogExample() {
  const [open, setOpen] = React.useState(false)
  const [last, setLast] = React.useState<string | null>(null)

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "j" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  const run = (command: string) => {
    setLast(command)
    setOpen(false)
  }

  return (
    <div className="flex flex-col items-start gap-3">
      <Button variant="outline" onClick={() => setOpen(true)} aria-keyshortcuts="Control+J Meta+J">
        Open the command palette
        <KbdGroup>
          <Kbd>Ctrl</Kbd>
          <Kbd>J</Kbd>
        </KbdGroup>
      </Button>
      <p role="status" className="font-sans text-body-sm text-muted-foreground">
        {last ? `Ran: ${last}` : "Nothing run yet."}
      </p>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command label="Commands">
          <CommandInput placeholder="Type a command or search…" />
          <CommandList>
            <CommandEmpty>No command found.</CommandEmpty>
            <CommandGroup heading="Go to">
              <CommandItem onSelect={run}>
                <LayoutDashboard />
                Dashboard
              </CommandItem>
              <CommandItem onSelect={run}>
                <FileText />
                Documents
              </CommandItem>
            </CommandGroup>
            <CommandGroup heading="Theme">
              <CommandItem onSelect={run}>
                <Sun />
                Light theme
              </CommandItem>
              <CommandItem onSelect={run}>
                <Moon />
                Dark theme
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </div>
  )
}
