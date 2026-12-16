import { Field, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"

/** It grows with its content. */
export default function TextareaDemo() {
  return (
    <Field className="w-full max-w-md">
      <FieldLabel>Notes</FieldLabel>
      <Textarea defaultValue="Ship the Input next, then Avatar and Card." />
    </Field>
  )
}
