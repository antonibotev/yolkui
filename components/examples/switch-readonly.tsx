import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"

/**
 * Read-only shows a value that someone else controls: full strength, submitted with
 * the form, but it cannot change. Say who controls it in a description.
 */
export default function SwitchReadOnly() {
  return (
    <Field className="max-w-xs">
      <FieldLabel>
        <Switch name="two-factor" defaultChecked readOnly />
        Two-factor authentication
      </FieldLabel>
      <FieldDescription>Required by your organization. An admin can turn it off.</FieldDescription>
    </Field>
  )
}
