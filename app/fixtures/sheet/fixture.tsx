"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import SheetNoCloseButton from "@/components/examples/sheet-no-close-button"
import SheetRtl from "@/components/examples/sheet-rtl"
import SheetScroll from "@/components/examples/sheet-scroll"
import SheetSide from "@/components/examples/sheet-side"

/**
 * A button behind the sheet that counts its clicks (a click that reaches it got
 * through the backdrop), a page tall enough to scroll, and the examples the browser
 * measures.
 */
export function SheetFixture() {
  const [clicks, setClicks] = React.useState(0)
  return (
    <div className="flex flex-col items-start gap-8">
      <Button variant="outline" onClick={() => setClicks((n) => n + 1)}>
        Behind
      </Button>
      <output aria-label="Clicks behind">{clicks}</output>
      <Sheet>
        <SheetTrigger render={<Button variant="outline" />}>Rename</SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Rename project</SheetTitle>
            <SheetDescription>Your team sees this name.</SheetDescription>
          </SheetHeader>
          <div className="px-4">
            <input aria-label="Name" defaultValue="Yolk" className="w-full rounded-lg border px-3 py-1.5 text-body" />
          </div>
          <SheetFooter>
            <SheetClose render={<Button />}>Save</SheetClose>
            <SheetClose render={<Button variant="outline" />}>Cancel</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      <Sheet modal={false}>
        <SheetTrigger render={<Button variant="outline" />}>Inspector</SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Inspector</SheetTitle>
            <SheetDescription>The page behind stays usable.</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
      <Sheet>
        <SheetTrigger render={<Button variant="outline" />}>Long</SheetTrigger>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle>Long sheet</SheetTitle>
          </SheetHeader>
          <div className="h-[150vh] shrink-0 px-4">Rows</div>
        </SheetContent>
      </Sheet>
      <SheetSide />
      <SheetNoCloseButton />
      <SheetScroll />
      <SheetRtl />
      {/* Tall enough that the page scrolls, so a scroll lock shows. */}
      <div className="h-[200vh]" aria-hidden="true" />
    </div>
  )
}
