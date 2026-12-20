"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { TokenInput } from "@/components/ui/token-input"

/** In a form each token goes out under `name`. Enter in the empty field submits the form; Enter with text in it makes a token first. */
export default function TokenInputForm() {
  const [sent, setSent] = React.useState("")
  return (
    <form
      className="flex w-full max-w-sm flex-col items-start gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        setSent(`Sent skills=${new FormData(event.currentTarget).getAll("skills").join(", ")}`)
      }}
    >
      <Field className="w-full">
        <FieldLabel>Skills</FieldLabel>
        <TokenInput name="skills" defaultValue={["TypeScript", "CSS"]} placeholder="Add a skill" />
      </Field>
      <Button type="submit">Save</Button>
      <p aria-live="polite" className="min-h-5 text-body-sm text-muted-foreground">
        {sent}
      </p>
    </form>
  )
}
