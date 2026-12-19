"use client"

import * as React from "react"

import { Field, FieldLabel } from "@/components/ui/field"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"

/** value and onValueChange keep the code in your state; onValueComplete runs once the last box fills. */
export default function InputOTPControlled() {
  const [value, setValue] = React.useState("")
  const [complete, setComplete] = React.useState(false)

  return (
    <Field>
      <FieldLabel>Verification code</FieldLabel>
      <InputOTP
        maxLength={6}
        value={value}
        onValueChange={(next) => {
          setValue(next)
          setComplete(false)
        }}
        onValueComplete={() => setComplete(true)}
      >
        <InputOTPGroup>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <InputOTPSlot key={index} index={index} />
          ))}
        </InputOTPGroup>
      </InputOTP>
      <p role="status" className="font-sans text-body-sm text-muted-foreground">
        {complete ? `Checking ${value}…` : value ? `${value.length} of 6 digits entered.` : "Enter your code."}
      </p>
    </Field>
  )
}
