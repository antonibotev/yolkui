"use client"

import * as React from "react"

import CommandChecked from "@/components/examples/command-checked"
import CommandDemo from "@/components/examples/command-demo"
import CommandDialogExample from "@/components/examples/command-dialog"
import CommandRtl from "@/components/examples/command-rtl"
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command"

const frame = "shadow-(--popover-shadow) ring-1 ring-hairline"
const fruits = ["Apple", "Banana", "Cherry"]

/** One list named after the variant, so no two on the page share a name. */
function Fruit({ label, ...props }: { label: string } & Omit<React.ComponentProps<typeof Command>, "children">) {
  return (
    <Command label={label} className={frame} {...props}>
      <CommandInput placeholder="Search fruit…" />
      <CommandList>
        <CommandEmpty>No fruit found.</CommandEmpty>
        {fruits.map((fruit) => (
          <CommandItem key={fruit}>{fruit}</CommandItem>
        ))}
      </CommandList>
    </Command>
  )
}

function Controlled() {
  const [search, setSearch] = React.useState("an")
  return (
    <div className="flex flex-col gap-3">
      <Fruit label="Fruit, text held outside" search={search} onSearchChange={setSearch} />
      <output aria-label="Text typed">{search}</output>
    </div>
  )
}

function DialogWithClose() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open the fruit palette
      </button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Fruit palette" description="Search for a fruit." showCloseButton>
        <Command label="Fruit, in a dialog">
          <CommandInput placeholder="Search fruit…" />
          <CommandList>
            <CommandEmpty>No fruit found.</CommandEmpty>
            {fruits.map((fruit) => (
              <CommandItem key={fruit} onSelect={() => setOpen(false)}>
                {fruit}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function CommandKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <CommandDemo key="demo" />],
    ["dialog", <CommandDialogExample key="dialog" />],
    ["checked", <CommandChecked key="checked" />],
    ["right to left", <CommandRtl key="rtl" />],
    ["no filter", <Fruit key="no-filter" label="Fruit, never filtered" shouldFilter={false} />],
    ["own filter", <Fruit key="own-filter" label="Fruit, matched from the start" filter={(value, search) => value.toLowerCase().startsWith(search.toLowerCase())} />],
    ["controlled", <Controlled key="controlled" />],
    ["dialog with close", <DialogWithClose key="dialog-close" />],
    [
      "long list",
      <Command key="long" label="Numbers" className={frame}>
        <CommandInput placeholder="Search numbers…" />
        <CommandList>
          <CommandEmpty>No number found.</CommandEmpty>
          <CommandGroup heading="Low">
            {Array.from({ length: 12 }, (_, index) => (
              <CommandItem key={index}>Number {index + 1}</CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="High">
            {Array.from({ length: 12 }, (_, index) => (
              <CommandItem key={index}>Number {index + 13}</CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>,
    ],
  ]
  return (
    <div className="flex flex-col gap-12">
      {variants.map(([name, node]) => (
        <section key={name} aria-label={name} data-variant={name}>
          {node}
        </section>
      ))}
    </div>
  )
}
