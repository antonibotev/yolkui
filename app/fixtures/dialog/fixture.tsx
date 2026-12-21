"use client"

import * as React from "react"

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
import DialogConfirmClose from "@/components/examples/dialog-confirm-close"
import DialogOutsideScroll from "@/components/examples/dialog-outside-scroll"
import DialogRtl from "@/components/examples/dialog-rtl"

/**
 * A button behind the dialog that counts its clicks (a click that reaches it got
 * through the backdrop), a page tall enough to scroll, and the examples the browser
 * measures.
 */
export function DialogFixture() {
  const [clicks, setClicks] = React.useState(0)
  return (
    <div className="flex flex-col items-start gap-8">
      <Button variant="outline" onClick={() => setClicks((n) => n + 1)}>
        Behind
      </Button>
      <output aria-label="Clicks behind">{clicks}</output>
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>Rename</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename project</DialogTitle>
            <DialogDescription>Your team sees this name.</DialogDescription>
          </DialogHeader>
          <input aria-label="Name" defaultValue="Yolk" className="rounded-lg border px-3 py-1.5" />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <DialogClose render={<Button />}>Save</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>Tall</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Terms of service</DialogTitle>
            <DialogDescription>Text put straight in the dialog, so the whole of it scrolls.</DialogDescription>
          </DialogHeader>
          <div className="h-[200vh] shrink-0 rounded-lg bg-muted" />
          <DialogFooter>
            <DialogClose render={<Button />}>Accept</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <DialogOutsideScroll />
      <DialogConfirmClose />
      <DialogRtl />
      {/* Tall enough that the page scrolls, so a scroll lock shows. */}
      <div className="h-[200vh]" aria-hidden="true" />
    </div>
  )
}
