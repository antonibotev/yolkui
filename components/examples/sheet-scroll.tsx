import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

const events = [
  "Maya renamed the project to Website redesign.",
  "Noah invited three people.",
  "Ava changed the plan to Team.",
  "Liam added a custom domain.",
  "Maya turned on two-factor authentication.",
  "Emma removed an API key.",
  "Noah exported the audit log.",
  "Ava archived two projects.",
  "Liam changed the billing email.",
  "Emma restored a deleted file.",
  "Maya updated the build command.",
  "Noah connected a repository.",
  "Ava set a spending limit.",
  "Liam left the workspace.",
]

/**
 * Long content scrolls inside the sheet, and the header and the footer stay in
 * view (sticky, on the sheet's own fill).
 */
export default function SheetScroll() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Activity</SheetTrigger>
      <SheetContent>
        <SheetHeader className="sticky top-0 z-10 bg-popover">
          <SheetTitle>Activity</SheetTitle>
          <SheetDescription>Everything that changed this month.</SheetDescription>
        </SheetHeader>
        <ul className="flex flex-col gap-3 px-4 text-body-sm text-foreground">
          {events.map((event) => (
            <li key={event} className="rounded-lg bg-muted p-3">
              {event}
            </li>
          ))}
        </ul>
        <SheetFooter className="sticky bottom-0 bg-popover">
          <SheetClose render={<Button variant="outline" />}>Done</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
