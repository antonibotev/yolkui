"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Toaster, createToastManager, toast } from "@/components/ui/toast"
import ToastDemo from "@/components/examples/toast-demo"
import ToastOnce from "@/components/examples/toast-once"
import ToastPosition from "@/components/examples/toast-position"
import ToastPromise from "@/components/examples/toast-promise"
import ToastStay from "@/components/examples/toast-stay"
import ToastTypes from "@/components/examples/toast-types"

/** An urgent toast: announced as an alert. */
function Urgent() {
  return (
    <Button
      variant="outline"
      onClick={() => toast.add({ type: "error", priority: "high", title: "Payment failed", description: "Your card was declined." })}
    >
      Fail a payment
    </Button>
  )
}

/** Four at once: the limit is three, so the oldest waits. */
function Many() {
  return (
    <Button
      variant="outline"
      onClick={() => {
        for (const n of [1, 2, 3, 4]) toast.add({ title: `Upload ${n} finished`, description: `photo-${n}.jpg` })
      }}
    >
      Upload four
    </Button>
  )
}

/** A long title and description wrap inside the 360 width. */
function Long() {
  return (
    <Button
      variant="outline"
      onClick={() =>
        toast.add({
          title: "The export of the quarterly report to the shared drive has finished",
          description: "Every sheet was copied, and the links in the summary now point at the new files in the Finance folder.",
        })
      }
    >
      Show a long toast
    </Button>
  )
}

/** A toast added from inside a Dialog sits above it and can be closed while it stays open. */
function OverDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Open a dialog</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share</DialogTitle>
          <DialogDescription>Copy a link to this page.</DialogDescription>
        </DialogHeader>
        <Button onClick={() => toast.add({ title: "Link copied" })}>Copy link</Button>
      </DialogContent>
    </Dialog>
  )
}

// Its own manager and Toaster: a region and close button with their own names, at the bottom start.
const translated = createToastManager()

function Translated() {
  return (
    <>
      <Button variant="outline" onClick={() => translated.add({ title: "All set", description: "Your changes are stored." })}>
        Show with own labels
      </Button>
      <Toaster toastManager={translated} position="bottom-start" label="Alerts" closeLabel="Dismiss" />
    </>
  )
}

const variants: [string, React.ComponentType][] = [
  ["demo", ToastDemo],
  ["types", ToastTypes],
  ["promise", ToastPromise],
  ["stay", ToastStay],
  ["once", ToastOnce],
  ["position", ToastPosition],
  ["urgent", Urgent],
  ["many", Many],
  ["long", Long],
  ["over a dialog", OverDialog],
  ["translated", Translated],
]

/** Every variant on one page, for the kitchen sink, axe and ARIA snapshot specs. The site's Toaster is in the root layout. */
export function ToastKitchenSink() {
  return (
    <div className="flex flex-col gap-8">
      {variants.map(([name, Variant]) => (
        <section key={name} aria-label={name} data-variant={name}>
          <Variant />
        </section>
      ))}
    </div>
  )
}
