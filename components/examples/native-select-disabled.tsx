import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

/** A disabled select fades and is left out of the form, as a native one is. */
export default function NativeSelectDisabled() {
  return (
    <Field disabled className="w-full max-w-xs">
      <FieldLabel>Region</FieldLabel>
      <NativeSelect defaultValue="eu" className="w-full">
        <NativeSelectOption value="eu">Europe (Frankfurt)</NativeSelectOption>
        <NativeSelectOption value="us">United States (Virginia)</NativeSelectOption>
      </NativeSelect>
      <FieldDescription>The region is set when the project is created.</FieldDescription>
    </Field>
  )
}
