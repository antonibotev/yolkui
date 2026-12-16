import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

/** The label wraps the box, so a click on the text toggles it too. */
export default function CheckboxDemo() {
  return (
    <div className="flex flex-col gap-6">
      <Field>
        <FieldLabel>
          <Checkbox name="remember" defaultChecked />
          Remember this device
        </FieldLabel>
      </Field>
      <Field className="max-w-xs">
        <FieldLabel>
          <Checkbox name="updates" />
          Product updates
        </FieldLabel>
        <FieldDescription>A short email when something new ships, at most once a month.</FieldDescription>
      </Field>
    </div>
  )
}
