import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"

const settings = [
  { id: "marketing", label: "Marketing emails", description: "News about features and offers, at most twice a month.", checked: false },
  { id: "security", label: "Security alerts", description: "A sign-in from a new device or a changed password.", checked: true },
]

/**
 * A settings list: the label and description on the start side, the switch at the
 * end of the row. The label points at the switch with htmlFor.
 */
export default function SwitchSettings() {
  return (
    <FieldGroup className="max-w-md">
      {settings.map((setting) => (
        <Field key={setting.id} orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor={setting.id}>{setting.label}</FieldLabel>
            <FieldDescription>{setting.description}</FieldDescription>
          </FieldContent>
          <Switch id={setting.id} name={setting.id} defaultChecked={setting.checked} />
        </Field>
      ))}
    </FieldGroup>
  )
}
