import { Field, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"

/** rows sets the least height in lines; the field still grows as you type. */
export default function TextareaRows() {
  return (
    <Field className="w-full max-w-md">
      <FieldLabel>Release notes</FieldLabel>
      <Textarea rows={6} placeholder="What changed, and why it matters." />
    </Field>
  )
}
