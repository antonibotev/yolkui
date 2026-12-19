import { Field, FieldLabel } from "@/components/ui/field"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"

/** A four-digit PIN in one group. mask shows a dot for each digit, as a password field does. */
export default function InputOTPFourDigits() {
  return (
    <Field>
      <FieldLabel>PIN</FieldLabel>
      <InputOTP maxLength={4} mask autoComplete="off">
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
        </InputOTPGroup>
      </InputOTP>
    </Field>
  )
}
