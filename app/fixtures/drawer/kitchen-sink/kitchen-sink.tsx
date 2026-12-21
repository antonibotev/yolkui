"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  createDrawerHandle,
} from "@/components/ui/drawer"
import DrawerDemo from "@/components/examples/drawer-demo"
import DrawerDialog from "@/components/examples/drawer-dialog"
import DrawerNested from "@/components/examples/drawer-nested"
import DrawerNonModal from "@/components/examples/drawer-non-modal"
import DrawerRtl from "@/components/examples/drawer-rtl"
import DrawerScroll from "@/components/examples/drawer-scroll"
import DrawerSides from "@/components/examples/drawer-sides"
import DrawerSnapPoints from "@/components/examples/drawer-snap-points"
import DrawerSwipeHandle from "@/components/examples/drawer-swipe-handle"

function Body({ name }: { name: string }) {
  return (
    <>
      <DrawerHeader>
        <DrawerTitle>{name}</DrawerTitle>
      </DrawerHeader>
      <DrawerFooter>
        <DrawerClose render={<Button />}>Done</DrawerClose>
      </DrawerFooter>
    </>
  )
}

/** A small drawer named after its variant, so no two on the page share a name. */
function Named({
  name,
  contentClassName,
  ...props
}: { name: string; contentClassName?: string } & Omit<React.ComponentProps<typeof Drawer>, "children">) {
  return (
    <Drawer {...props}>
      <DrawerTrigger render={<Button variant="outline" />}>Open {name}</DrawerTrigger>
      <DrawerContent className={contentClassName}>
        <Body name={name} />
      </DrawerContent>
    </Drawer>
  )
}

function Labelled() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>Open image preview</DrawerTrigger>
      <DrawerContent aria-label="Image preview">
        <div className="m-4 h-40 rounded-lg bg-muted" />
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close preview</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

const detached = createDrawerHandle()

function Detached() {
  return (
    <>
      <DrawerTrigger handle={detached} render={<Button variant="outline" />}>
        Open detached
      </DrawerTrigger>
      <Drawer handle={detached}>
        <DrawerContent>
          <Body name="Detached" />
        </DrawerContent>
      </Drawer>
    </>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function DrawerKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <DrawerDemo key="demo" />],
    ["sides", <DrawerSides key="sides" />],
    ["swipe handle", <DrawerSwipeHandle key="swipe-handle" />],
    ["snap points", <DrawerSnapPoints key="snap-points" />],
    ["nested", <DrawerNested key="nested" />],
    ["non-modal", <DrawerNonModal key="non-modal" />],
    ["scroll", <DrawerScroll key="scroll" />],
    ["dialog", <DrawerDialog key="dialog" />],
    ["rtl", <DrawerRtl key="rtl" />],
    ["trap focus", <Named key="trap-focus" name="Trap focus" modal="trap-focus" swipeDirection="right" />],
    ["no pointer dismissal", <Named key="no-pointer" name="No pointer dismissal" disablePointerDismissal />],
    ["snap points without a handle", <Named key="no-handle" name="No handle" snapPoints={["10rem", 1]} showSwipeHandle={false} />],
    ["floating", <Named key="floating" name="Floating" contentClassName="rounded-2xl [--drawer-inset:--spacing(2)]" />],
    ["detached trigger", <Detached key="detached" />],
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
