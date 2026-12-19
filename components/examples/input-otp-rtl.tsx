"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"

import { Field, FieldLabel } from "@/components/ui/field"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"

/**
 * People type a code left to right in every language, so the boxes keep dir="ltr"
 * inside a right-to-left page; the label follows the page. slotLabel translates
 * the names of the boxes. The text is Arabic (lang="ar"), as in a real RTL app.
 */
export default function InputOTPRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar">
        <Field>
          {/* "Verification code" */}
          <FieldLabel>رمز التحقق</FieldLabel>
          {/* slotLabel: "Digit 2 of 4" */}
          <InputOTP maxLength={4} dir="ltr" slotLabel={(position, length) => `الرقم ${position} من ${length}`}>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
            </InputOTPGroup>
          </InputOTP>
        </Field>
      </div>
    </DirectionProvider>
  )
}
