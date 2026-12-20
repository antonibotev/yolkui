"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Rating } from "@/components/ui/rating"

/** In a form the score goes out under `name`. `required` stops the form until there is a score, and Reset brings back the first one. */
export default function RatingForm() {
  const [sent, setSent] = React.useState("")
  return (
    <form
      className="flex w-full max-w-xs flex-col items-start gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        setSent(`Sent stay=${new FormData(event.currentTarget).get("stay")}`)
      }}
      onReset={() => setSent("")}
    >
      <Field name="stay">
        <FieldLabel>How was your stay?</FieldLabel>
        <Rating name="stay" required />
        <FieldError />
      </Field>
      <div className="flex gap-2">
        <Button type="submit">Send review</Button>
        <Button type="reset" variant="soft">
          Reset
        </Button>
      </div>
      <p aria-live="polite" className="min-h-5 text-body-sm text-muted-foreground">
        {sent}
      </p>
    </form>
  )
}
