"use client"

import { Button } from "@/components/ui/button"
import {
  createDialogHandle,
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

type Member = { name: string; email: string }

const members: Member[] = [
  { name: "Ada Lovelace", email: "ada@yolkui.com" },
  { name: "Grace Hopper", email: "grace@yolkui.com" },
  { name: "Alan Turing", email: "alan@yolkui.com" },
]

// One handle links every row's button to the one dialog below (Base UI's handle).
const editMember = createDialogHandle<Member>()

/**
 * One dialog, many triggers: each row's Edit button carries its member as the
 * payload, and the dialog reads it. Focus returns to the row's own button.
 */
export default function DialogDetachedTriggers() {
  return (
    <>
      <ul className="flex w-full max-w-sm flex-col divide-y divide-border">
        {members.map((member) => (
          <li key={member.email} className="flex items-center justify-between gap-4 py-2">
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-body-sm font-medium">{member.name}</span>
              <span className="truncate text-caption text-muted-foreground">{member.email}</span>
            </div>
            <DialogTrigger
              handle={editMember}
              payload={member}
              render={<Button variant="outline" size="sm" aria-label={`Edit ${member.name}`} />}
            >
              Edit
            </DialogTrigger>
          </li>
        ))}
      </ul>
      <Dialog handle={editMember}>
        {({ payload }) => (
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit {payload?.name}</DialogTitle>
              <DialogDescription>Changes are seen by everyone in the workspace.</DialogDescription>
            </DialogHeader>
            <Field>
              <FieldLabel>Email</FieldLabel>
              <Input type="email" defaultValue={payload?.email} key={payload?.email} />
            </Field>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
              <DialogClose render={<Button />}>Save</DialogClose>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </>
  )
}
