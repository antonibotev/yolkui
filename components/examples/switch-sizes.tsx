import { Field, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"

/** default is 40×20, the height of the label's line; sm is 32×16 for dense lists. */
export default function SwitchSizes() {
  return (
    <div className="flex flex-col gap-4">
      <Field>
        <FieldLabel>
          <Switch name="wifi" defaultChecked />
          Wi-Fi
        </FieldLabel>
      </Field>
      <Field>
        <FieldLabel>
          <Switch name="bluetooth" size="sm" defaultChecked />
          Bluetooth
        </FieldLabel>
      </Field>
    </div>
  )
}
