import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"

const sizes = ["sm", "default", "lg"] as const

/** size sets each box: 32, 36 and 40px square. With no visible label, a label for a screen reader names each field. */
export default function InputOTPSizes() {
  return (
    <div className="flex flex-col items-start gap-4">
      {sizes.map((size) => (
        <div key={size} className="flex flex-col gap-2">
          <label htmlFor={`input-otp-${size}`} className="sr-only">
            Code, {size}
          </label>
          <InputOTP id={`input-otp-${size}`} maxLength={4} size={size} defaultValue="12">
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
            </InputOTPGroup>
          </InputOTP>
        </div>
      ))}
    </div>
  )
}
