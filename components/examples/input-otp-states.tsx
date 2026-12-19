import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"

const slots = [0, 1, 2, 3]

/** Disabled fades and takes no input; read-only keeps the code readable; invalid pairs the red rings with a message. */
export default function InputOTPStates() {
  return (
    <div className="flex flex-wrap items-start gap-8">
      <Field disabled>
        <FieldLabel>Code</FieldLabel>
        <InputOTP maxLength={4} defaultValue="48" disabled>
          <InputOTPGroup>
            {slots.map((index) => (
              <InputOTPSlot key={index} index={index} />
            ))}
          </InputOTPGroup>
        </InputOTP>
        <FieldDescription>Request a new code first.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Your PIN</FieldLabel>
        <InputOTP maxLength={4} defaultValue="2718" readOnly>
          <InputOTPGroup>
            {slots.map((index) => (
              <InputOTPSlot key={index} index={index} />
            ))}
          </InputOTPGroup>
        </InputOTP>
        <FieldDescription>Set by your administrator.</FieldDescription>
      </Field>
      <Field invalid>
        <FieldLabel>Code</FieldLabel>
        <InputOTP maxLength={4} defaultValue="0000">
          <InputOTPGroup>
            {slots.map((index) => (
              <InputOTPSlot key={index} index={index} />
            ))}
          </InputOTPGroup>
        </InputOTP>
        <FieldError match>That code is not right. Try again.</FieldError>
      </Field>
    </div>
  )
}
