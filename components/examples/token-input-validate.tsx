"use client"

import * as React from "react"

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { TokenInput } from "@/components/ui/token-input"

const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)

/** Only an email address becomes a token: `validate` says no to anything else, and the text stays in the field to fix. Paste a list with commas or one address a line to add them all. */
export default function TokenInputValidate() {
  const [value, setValue] = React.useState(["ada@example.com"])
  return (
    <Field className="max-w-sm">
      <FieldLabel>Invite people</FieldLabel>
      <TokenInput type="email" value={value} onValueChange={setValue} validate={isEmail} placeholder="name@example.com" />
      <FieldDescription>
        {value.length} {value.length === 1 ? "person" : "people"} invited. Press Enter after each address.
      </FieldDescription>
    </Field>
  )
}
