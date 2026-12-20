"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Listbox, ListboxItem, ListboxItemIndicator } from "@/components/ui/listbox"

const days = ["Monday", "Wednesday", "Friday"]

/** In a form each chosen option goes out under `name`. Here two days are chosen, so the form gets the name twice. */
export default function ListboxForm() {
  const [sent, setSent] = React.useState("")
  return (
    <form
      className="flex w-full max-w-xs flex-col items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        setSent(`Sent days=${new FormData(event.currentTarget).getAll("days").join(", ")}`)
      }}
    >
      <span id="listbox-form-label" className="text-body-sm font-medium">
        Delivery days
      </span>
      <Listbox aria-labelledby="listbox-form-label" multiple name="days" defaultValue={["Monday", "Friday"]}>
        {days.map((day) => (
          <ListboxItem key={day} value={day}>
            {day}
            <ListboxItemIndicator />
          </ListboxItem>
        ))}
      </Listbox>
      <Button type="submit">Save</Button>
      <p aria-live="polite" className="min-h-5 text-body-sm text-muted-foreground">
        {sent}
      </p>
    </form>
  )
}
