import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

/**
 * Read-only shows a value that someone else controls: full strength, submitted with
 * the form, but it cannot change. Say who controls it in a description.
 */
export default function CheckboxReadOnly() {
  return (
    <Field className="max-w-xs">
      <FieldLabel>
        <Checkbox name="audit-log" defaultChecked readOnly />
        Keep an audit log
      </FieldLabel>
      <FieldDescription>Set by your organization. Ask an admin to change it.</FieldDescription>
    </Field>
  )
}
