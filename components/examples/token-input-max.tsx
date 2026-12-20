"use client"

import * as React from "react"

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { TokenInput } from "@/components/ui/token-input"

/** `max` stops the field at three tokens. The line under it counts them, so the limit is never a surprise. */
export default function TokenInputMax() {
  const [value, setValue] = React.useState(["travel", "food"])
  return (
    <Field className="max-w-sm">
      <FieldLabel>Interests</FieldLabel>
      <TokenInput value={value} onValueChange={setValue} max={3} placeholder={value.length < 3 ? "Add an interest" : undefined} />
      <FieldDescription>{value.length} of 3 chosen.</FieldDescription>
    </Field>
  )
}
