import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

/** A select in a form: the browser's own list, on Input's surface. */
export default function NativeSelectDemo() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Country</FieldLabel>
      <NativeSelect defaultValue="ch" className="w-full">
        <NativeSelectOption value="ca">Canada</NativeSelectOption>
        <NativeSelectOption value="fr">France</NativeSelectOption>
        <NativeSelectOption value="de">Germany</NativeSelectOption>
        <NativeSelectOption value="ch">Switzerland</NativeSelectOption>
        <NativeSelectOption value="us">United States</NativeSelectOption>
      </NativeSelect>
      <FieldDescription>Used for tax and invoices.</FieldDescription>
    </Field>
  )
}
