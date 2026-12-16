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
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

/**
 * Work your code tracks itself, as a data library's mutate() and isPending: pass
 * loading={isPending} to the Save. It loads while the work runs, Escape and the
 * backdrop wait, and your code closes the dialog when the work succeeds.
 */
export default function DialogLoading() {
  const [open, setOpen] = React.useState(false)
  const [isPending, setPending] = React.useState(false)

  function save() {
    setPending(true)
    // your request here; close on success
    setTimeout(() => {
      setPending(false)
      setOpen(false)
    }, 1000)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>Change email</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change email</DialogTitle>
          <DialogDescription>We send a link to the new address to confirm it.</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>Email</FieldLabel>
          <Input type="email" defaultValue="ada@example.com" />
        </Field>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <DialogClose render={<Button loadingText="Saving" />} loading={isPending} onClick={save}>
            Save
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
