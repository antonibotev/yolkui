import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"

/** Red is never the only signal: the error says what to do, beside an icon. */
export default function SwitchInvalid() {
  return (
    <Field invalid>
      <FieldLabel>
        <Switch name="backups" required />
        Automatic backups
      </FieldLabel>
      <FieldError match>Turn on backups to publish this workspace.</FieldError>
    </Field>
  )
}
