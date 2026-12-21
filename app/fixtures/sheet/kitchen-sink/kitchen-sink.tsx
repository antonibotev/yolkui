"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger, createSheetHandle } from "@/components/ui/sheet"
import SheetDemo from "@/components/examples/sheet-demo"
import SheetNoCloseButton from "@/components/examples/sheet-no-close-button"
import SheetRtl from "@/components/examples/sheet-rtl"
import SheetScroll from "@/components/examples/sheet-scroll"
import SheetSide from "@/components/examples/sheet-side"

function Body({ name }: { name: string }) {
  return (
    <>
      <SheetHeader>
        <SheetTitle>{name}</SheetTitle>
      </SheetHeader>
      <SheetFooter>
        <SheetClose render={<Button />}>Done</SheetClose>
      </SheetFooter>
    </>
  )
}

/** A small sheet named after its variant, so no two on the page share a name. */
function Named({ name, ...props }: { name: string } & Omit<React.ComponentProps<typeof Sheet>, "children">) {
  return (
    <Sheet {...props}>
      <SheetTrigger render={<Button variant="outline" />}>Open {name}</SheetTrigger>
      <SheetContent>
        <Body name={name} />
      </SheetContent>
    </Sheet>
  )
}

function Labelled() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Open image preview</SheetTrigger>
      <SheetContent aria-label="Image preview" closeLabel="Close preview">
        <div className="m-4 h-40 rounded-lg bg-muted" />
      </SheetContent>
    </Sheet>
  )
}

const detached = createSheetHandle()

function Detached() {
  return (
    <>
      <SheetTrigger handle={detached} render={<Button variant="outline" />}>
        Open detached
      </SheetTrigger>
      <Sheet handle={detached}>
        <SheetContent>
          <Body name="Detached" />
        </SheetContent>
      </Sheet>
    </>
  )
}

function Saving() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Open saving</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Saving</SheetTitle>
        </SheetHeader>
        <SheetFooter>
          <SheetClose render={<Button />} onClick={() => new Promise<void>((resolve) => setTimeout(resolve, 3000))}>
            Save
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function SheetKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <SheetDemo key="demo" />],
    ["side", <SheetSide key="side" />],
    ["no close button", <SheetNoCloseButton key="no-close-button" />],
    ["scroll", <SheetScroll key="scroll" />],
    ["rtl", <SheetRtl key="rtl" />],
    ["non-modal", <Named key="non-modal" name="Non-modal" modal={false} />],
    ["trap focus", <Named key="trap-focus" name="Trap focus" modal="trap-focus" />],
    ["no pointer dismissal", <Named key="no-pointer" name="No pointer dismissal" disablePointerDismissal />],
    ["detached trigger", <Detached key="detached" />],
    ["async close", <Saving key="saving" />],
    ["aria-label", <Labelled key="aria-label" />],
  ]
  return (
    <div className="flex flex-col gap-6">
      {variants.map(([name, node]) => (
        <section key={name} aria-label={name} data-variant={name} className="flex flex-col items-start gap-2">
          {node}
        </section>
      ))}
    </div>
  )
}
