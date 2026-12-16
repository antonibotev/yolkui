import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"

/**
 * orientation="horizontal" puts a control beside its label, linked by id and htmlFor.
 * A FieldContent holds the label and a description, both beside the control.
 */
export default function FieldHorizontal() {
  return (
    <FieldGroup className="max-w-sm">
      <Field orientation="horizontal">
        <Checkbox id="weekly-digest" name="digest" />
        <FieldLabel htmlFor="weekly-digest">Weekly digest</FieldLabel>
      </Field>
      <Field orientation="horizontal">
        <Checkbox id="security-alerts" name="alerts" defaultChecked />
        <FieldContent>
          <FieldLabel htmlFor="security-alerts">Security alerts</FieldLabel>
          <FieldDescription>New sign-ins and password changes, sent at once.</FieldDescription>
        </FieldContent>
      </Field>
    </FieldGroup>
  )
}
