"use client"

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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const visibility = [
  { label: "Only me", value: "private" },
  { label: "My team", value: "team" },
  { label: "Anyone with the link", value: "link" },
]

/**
 * A form in a dialog: focus starts on the first field and returns to the button when
 * it closes. Save is async, so the dialog waits for it, loading, and then closes.
 */
export default function DialogDemo() {
  async function save() {
    await new Promise((resolve) => setTimeout(resolve, 1000)) // your request here
  }

  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Edit project</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit project</DialogTitle>
          <DialogDescription>Your team sees the name in the sidebar.</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input defaultValue="Yolk website" />
        </Field>
        <Field>
          <FieldLabel>Visibility</FieldLabel>
          <Select items={visibility} defaultValue="team">
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {visibility.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <DialogClose render={<Button loadingText="Saving" />} onClick={save}>
            Save
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
