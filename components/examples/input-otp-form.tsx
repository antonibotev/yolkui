"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp"

/** In a form the code is one value under its name. autoSubmit sends the form when the last digit lands; the button is still there. */
export default function InputOTPForm() {
  const [sent, setSent] = React.useState<string | null>(null)

  return (
    <form
      className="flex flex-col items-start gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        setSent(String(new FormData(event.currentTarget).get("code") ?? ""))
      }}
    >
      <Field>
        <FieldLabel>Verification code</FieldLabel>
        <InputOTP maxLength={6} name="code" autoSubmit required>
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
        <FieldDescription>We sent it to the number ending in 42.</FieldDescription>
      </Field>
      <Button type="submit">Verify</Button>
      <p role="status" className="font-sans text-body-sm text-muted-foreground">
        {sent ? `Submitted ${sent}.` : ""}
      </p>
    </form>
  )
}
