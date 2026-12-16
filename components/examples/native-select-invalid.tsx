import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

/** Field invalid turns the edge and the focus outline red; FieldError says why. */
export default function NativeSelectInvalid() {
  return (
    <Field invalid className="w-full max-w-xs">
      <FieldLabel>Plan</FieldLabel>
      <NativeSelect defaultValue="" required className="w-full">
        <NativeSelectOption value="" disabled>
          Select a plan
        </NativeSelectOption>
        <NativeSelectOption value="free">Free</NativeSelectOption>
        <NativeSelectOption value="pro">Pro</NativeSelectOption>
        <NativeSelectOption value="business">Business</NativeSelectOption>
      </NativeSelect>
      <FieldError match>Choose a plan to continue.</FieldError>
    </Field>
  )
}
