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
 * Focus goes where you say: initialFocus sends it to the email field, past the link
 * that comes first, and finalFocus to the list's heading when the dialog closes,
 * where the new member will show.
 */
export default function DialogFocus() {
  const email = React.useRef<HTMLInputElement>(null)
  const heading = React.useRef<HTMLHeadingElement>(null)
  return (
    <div className="flex flex-col items-start gap-3">
      <h3 ref={heading} tabIndex={-1} className="text-body-sm font-medium outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid">
        Members
      </h3>
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>Invite a member</DialogTrigger>
        <DialogContent initialFocus={email} finalFocus={heading}>
          <DialogHeader>
            <DialogTitle>Invite a member</DialogTitle>
            <DialogDescription>
              They get an email with a link. <a href="#roles">Read about roles</a> first if you are unsure.
            </DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel>Email</FieldLabel>
            <Input ref={email} type="email" placeholder="ada@example.com" />
          </Field>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <DialogClose render={<Button />}>Send invite</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
