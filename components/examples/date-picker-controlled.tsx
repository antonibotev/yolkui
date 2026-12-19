"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { DatePicker } from "@/components/ui/date-picker"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

/** The buttons set the date from outside. `null` empties it. */
export default function DatePickerControlled() {
  const [value, setValue] = React.useState<string | null>("2026-11-02")
  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <Button variant="soft" size="sm" onClick={() => setValue("2026-12-25")}>
          Christmas
        </Button>
        <Button variant="soft" size="sm" onClick={() => setValue(null)}>
          Clear
        </Button>
      </div>
      <Field>
        <FieldLabel>Due date</FieldLabel>
        <DatePicker value={value} onValueChange={setValue} />
        <FieldDescription>{value ? `The value is ${value}.` : "No date yet."}</FieldDescription>
      </Field>
    </div>
  )
}
