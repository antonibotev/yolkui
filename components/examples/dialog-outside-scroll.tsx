"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

const releases = [
  ["2.4", "Dialogs wait for slow work, and an alert always starts on Cancel."],
  ["2.3", "Combobox with chips, a search row in the list, and a read-only state."],
  ["2.2", "Context Menu, opened by a right click, a long press or the Menu key."],
  ["2.1", "Dropdown Menu with checkbox and radio items, submenus and shortcuts."],
  ["2.0", "Select with groups, several values, and a list that opens over its trigger."],
  ["1.9", "Toolbar that scrolls sideways with fades, in three surfaces."],
  ["1.8", "Toggle and Toggle Group, with a filled icon for item state."],
  ["1.7", "Switch, with read-only for Checkbox, Radio and Switch."],
  ["1.6", "Radio Group in a fieldset, with descriptions and a horizontal layout."],
  ["1.5", "Checkbox with a parent that checks all, and a mixed state."],
  ["1.4", "Tooltip that describes its trigger, with shortcuts."],
  ["1.3", "Tabs and Segmented Control, with a sliding selection."],
]

/**
 * scroll="outside": a dialog much taller than the screen runs past the bottom, and
 * the whole of it scrolls over the page, like a page of its own. For long reading;
 * a form with actions is better inside (the default), where the buttons stay.
 */
export default function DialogOutsideScroll() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>What&apos;s new</DialogTrigger>
      <DialogContent scroll="outside">
        <DialogHeader>
          <DialogTitle>What&apos;s new</DialogTitle>
          <DialogDescription>Every release since the first components.</DialogDescription>
        </DialogHeader>
        {releases.map(([version, text]) => (
          <section key={version} className="flex flex-col gap-1">
            <h3 className="font-medium">Version {version}</h3>
            <p className="text-muted-foreground">{text}</p>
          </section>
        ))}
        <DialogFooter>
          <DialogClose render={<Button />}>Done</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
