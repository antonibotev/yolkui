"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const wide = "(min-width: 48rem)"

function subscribe(onChange: () => void) {
  const query = window.matchMedia(wide)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/** True from 768px up. False on the server and while the page loads, so both draw the same. */
function useWide() {
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(wide).matches,
    () => false,
  )
}

function NameField() {
  return (
    <Field>
      <FieldLabel htmlFor="drawer-dialog-name">Name</FieldLabel>
      <Input id="drawer-dialog-name" defaultValue="Maya Chen" autoComplete="off" />
    </Field>
  )
}

/** One task, two shells: a Dialog on a wide screen, a Drawer on a phone. The open state is shared, so a resize keeps it. */
export default function DrawerDialog() {
  const [open, setOpen] = React.useState(false)
  const isWide = useWide()

  if (isWide) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button variant="outline" />}>Edit profile</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>Change the name people see.</DialogDescription>
          </DialogHeader>
          <NameField />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <DialogClose render={<Button />}>Save</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger render={<Button variant="outline" />}>Edit profile</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Edit profile</DrawerTitle>
          <DrawerDescription>Change the name people see.</DrawerDescription>
        </DrawerHeader>
        <div className="p-4">
          <NameField />
        </div>
        <DrawerFooter>
          <DrawerClose render={<Button />}>Save</DrawerClose>
          <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
