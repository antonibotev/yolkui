"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { DatePicker } from "@/components/ui/date-picker"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"

/** The form gets each date as "2026-11-02". Leave Check-out empty and choose Book to see the form stop. */
export default function DatePickerForm() {
  const [sent, setSent] = React.useState("")
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault()
        setSent([...new FormData(event.currentTarget)].map(([name, value]) => `${name}=${value}`).join(", "))
      }}
      onReset={() => setSent("")}
    >
      <FieldGroup>
        <Field>
          <FieldLabel>Check-in</FieldLabel>
          <DatePicker name="checkIn" defaultValue="2026-11-02" required />
        </Field>
        <Field>
          <FieldLabel>Check-out</FieldLabel>
          <DatePicker name="checkOut" required />
        </Field>
      </FieldGroup>
      <div className="flex gap-2">
        <Button type="submit">Book</Button>
        <Button type="reset" variant="soft">
          Reset
        </Button>
      </div>
      <p aria-live="polite" className="min-h-5 text-body-sm text-muted-foreground">
        {sent && `Sent ${sent}`}
      </p>
    </form>
  )
}
