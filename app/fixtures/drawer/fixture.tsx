"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer"
import DrawerNested from "@/components/examples/drawer-nested"
import DrawerNonModal from "@/components/examples/drawer-non-modal"
import DrawerRtl from "@/components/examples/drawer-rtl"
import DrawerScroll from "@/components/examples/drawer-scroll"
import DrawerSides from "@/components/examples/drawer-sides"
import DrawerSnapPoints from "@/components/examples/drawer-snap-points"
import DrawerSwipeHandle from "@/components/examples/drawer-swipe-handle"

/**
 * A button behind the drawer that counts its clicks (a click that reaches it got
 * through the backdrop), a page tall enough to scroll, and the examples the browser
 * measures and swipes.
 */
export function DrawerFixture() {
  const [clicks, setClicks] = React.useState(0)
  return (
    <div className="flex flex-col items-start gap-8">
      <Button variant="outline" onClick={() => setClicks((n) => n + 1)}>
        Behind
      </Button>
      <output aria-label="Clicks behind">{clicks}</output>
      <Drawer>
        <DrawerTrigger render={<Button variant="outline" />}>Rename</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Rename project</DrawerTitle>
            <DrawerDescription>Your team sees this name.</DrawerDescription>
          </DrawerHeader>
          <div className="p-4 pb-0">
            <input aria-label="Name" defaultValue="Yolk" className="w-full rounded-lg border px-3 py-1.5 text-body" />
          </div>
          <DrawerFooter>
            <DrawerClose render={<Button />}>Save</DrawerClose>
            <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <Drawer>
        <DrawerTrigger render={<Button variant="outline" />}>Floating</DrawerTrigger>
        <DrawerContent className="rounded-2xl [--drawer-inset:--spacing(2)]">
          <DrawerHeader>
            <DrawerTitle>Floating drawer</DrawerTitle>
          </DrawerHeader>
          <DrawerFooter>
            <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <DrawerSides />
      <DrawerSwipeHandle />
      <DrawerSnapPoints />
      <DrawerNested />
      <DrawerNonModal />
      <DrawerScroll />
      <DrawerRtl />
      {/* Tall enough that the page scrolls, so a scroll lock shows. */}
      <div className="h-[200vh]" aria-hidden="true" />
    </div>
  )
}
