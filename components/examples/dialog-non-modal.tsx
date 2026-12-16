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

/**
 * modal={false}: the page stays usable, so there is no backdrop, no scroll lock and
 * focus may leave. It sits in a corner, out of the way, and closes on Escape or a
 * click outside it. For something to keep open while working: a notice, a helper.
 */
export default function DialogNonModal() {
  return (
    <Dialog modal={false}>
      <DialogTrigger render={<Button variant="outline" />}>Keyboard shortcuts</DialogTrigger>
      <DialogContent className="top-auto bottom-4 left-auto translate-x-0 translate-y-0 end-4 sm:max-w-xs">
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>Keep this open while you work.</DialogDescription>
        </DialogHeader>
        <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2">
          <dt>Search</dt>
          <dd className="font-mono text-caption text-muted-foreground">⌘K</dd>
          <dt>New project</dt>
          <dd className="font-mono text-caption text-muted-foreground">⌘N</dd>
          <dt>Toggle sidebar</dt>
          <dd className="font-mono text-caption text-muted-foreground">⌘B</dd>
        </dl>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Close</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
