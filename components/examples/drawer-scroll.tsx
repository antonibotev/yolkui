import { Button } from "@/components/ui/button"
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer"

const changes = [
  "Date Picker takes a range of dates.",
  "Combobox shows chips for several values.",
  "Toast stacks and pauses under the pointer.",
  "Dialog steps back when another opens over it.",
  "Tabs keep the tallest panel's height in a popup.",
  "Slider reads its unit to a screen reader.",
  "Calendar marks today in the visitor's time zone.",
  "Navigation Menu opens a second level in one panel.",
  "Select lines the chosen item up with the trigger.",
  "Tooltip describes a disabled button.",
  "Accordion returns focus to its heading.",
  "Field wires the label, the hint and the error.",
]

/**
 * A long body scrolls between a header and a footer that stay in place: the
 * scroll box is a flex item (flex-1 overflow-y-auto), and tabIndex={0} lets a
 * keyboard scroll it.
 */
export default function DrawerScroll() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>What is new</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>What is new</DrawerTitle>
          <DrawerDescription>Twelve changes since your last visit.</DrawerDescription>
        </DrawerHeader>
        <div tabIndex={0} role="region" aria-label="Changes" className="min-h-0 flex-1 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid">
          <ul className="mx-auto flex max-w-sm flex-col gap-3 text-body-sm text-foreground">
            {changes.map((change) => (
              <li key={change} className="rounded-lg bg-muted p-3">
                {change}
              </li>
            ))}
          </ul>
        </div>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" className="mx-auto w-full max-w-sm" />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
