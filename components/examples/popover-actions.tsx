"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Popover, PopoverClose, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"

/**
 * Buttons that close it: PopoverClose rendered as a Button. Send is a plain
 * button here; your request would run in its onClick.
 */
export default function PopoverActions() {
  const [note, setNote] = React.useState("")
  return (
    <Popover onOpenChange={(open) => (open ? setNote("") : undefined)}>
      <PopoverTrigger render={<Button variant="outline" />}>Feedback</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Send feedback</PopoverTitle>
        </PopoverHeader>
        <Field>
          <FieldLabel htmlFor="popover-feedback" className="sr-only">
            Your feedback
          </FieldLabel>
          <Textarea
            id="popover-feedback"
            placeholder="What could be better?"
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </Field>
        <div className="flex justify-end gap-2">
          <PopoverClose render={<Button variant="ghost" size="sm" />}>Cancel</PopoverClose>
          <PopoverClose render={<Button size="sm" />}>Send</PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  )
}
