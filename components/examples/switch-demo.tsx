import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"

/** The label wraps the switch, so a click on the text turns it on or off too. */
export default function SwitchDemo() {
  return (
    <div className="flex flex-col gap-6">
      <Field>
        <FieldLabel>
          <Switch name="notifications" defaultChecked />
          Email notifications
        </FieldLabel>
      </Field>
      <Field className="max-w-xs">
        <FieldLabel>
          <Switch name="focus" />
          Focus mode
        </FieldLabel>
        <FieldDescription>Mutes every notification until you turn it off.</FieldDescription>
      </Field>
    </div>
  )
}
