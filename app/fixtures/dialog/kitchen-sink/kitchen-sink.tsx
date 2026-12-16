"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import DialogConfirmClose from "@/components/examples/dialog-confirm-close"
import DialogDemo from "@/components/examples/dialog-demo"
import DialogDetachedTriggers from "@/components/examples/dialog-detached-triggers"
import DialogFocus from "@/components/examples/dialog-focus"
import DialogLoading from "@/components/examples/dialog-loading"
import DialogNoCloseButton from "@/components/examples/dialog-no-close-button"
import DialogNonModal from "@/components/examples/dialog-non-modal"
import DialogOutsideClose from "@/components/examples/dialog-outside-close"
import DialogOutsideScroll from "@/components/examples/dialog-outside-scroll"
import DialogRtl from "@/components/examples/dialog-rtl"
import DialogScrollable from "@/components/examples/dialog-scrollable"
import DialogTabs from "@/components/examples/dialog-tabs"

/** A small dialog named after its variant, so no two on the page share a name. */
function Named({ name, ...props }: { name: string } & Omit<React.ComponentProps<typeof Dialog>, "children">) {
  return (
    <Dialog {...props}>
      <DialogTrigger render={<Button variant="outline" />}>Open {name}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{name}</DialogTitle>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button />}>Done</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Labelled() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Open image preview</DialogTrigger>
      <DialogContent aria-label="Image preview" closeLabel="Close preview">
        <div className="h-40 rounded-lg bg-muted" />
      </DialogContent>
    </Dialog>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function DialogKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <DialogDemo key="demo" />],
    ["scrollable", <DialogScrollable key="scrollable" />],
    ["outside scroll", <DialogOutsideScroll key="outside-scroll" />],
    ["outside close", <DialogOutsideClose key="outside-close" />],
    ["no close button", <DialogNoCloseButton key="no-close-button" />],
    ["detached triggers", <DialogDetachedTriggers key="detached-triggers" />],
    ["confirm close", <DialogConfirmClose key="confirm-close" />],
    ["focus", <DialogFocus key="focus" />],
    ["non-modal", <DialogNonModal key="non-modal" />],
    ["loading", <DialogLoading key="loading" />],
    ["tabs", <DialogTabs key="tabs" />],
    ["rtl", <DialogRtl key="rtl" />],
    ["trap focus", <Named key="trap-focus" name="Trap focus" modal="trap-focus" />],
    ["no pointer dismissal", <Named key="no-pointer" name="No pointer dismissal" disablePointerDismissal />],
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
