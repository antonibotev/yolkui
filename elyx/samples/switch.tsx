import type { ReactNode } from "react"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"

const samples: Record<string, ReactNode> = {
  default: (
    <div className="flex items-center gap-3">
      <Switch aria-label="Off" />
      <Switch defaultChecked aria-label="On" />
    </div>
  ),
  sm: (
    <div className="flex items-center gap-3">
      <Switch size="sm" aria-label="Off" />
      <Switch size="sm" defaultChecked aria-label="On" />
    </div>
  ),
  description: (
    <Field className="w-70">
      <FieldLabel>
        <Switch />
        Focus mode
      </FieldLabel>
      <FieldDescription>Mutes every notification until you turn it off.</FieldDescription>
    </Field>
  ),
  small: (
    <Field>
      <FieldLabel>
        <Switch size="sm" />
        Bluetooth
      </FieldLabel>
    </Field>
  ),
  invalid: (
    <Field invalid className="w-70">
      <FieldLabel>
        <Switch />
        Automatic backups
      </FieldLabel>
      <FieldError match>Turn on backups to publish this workspace.</FieldError>
    </Field>
  ),
}

export function SwitchSample({ sample = "default" }: { sample?: string }) {
  return samples[sample]
}

/** One labelled switch for the states. */
export function SwitchState({ on, invalid, disabled, readOnly }: { on?: boolean; invalid?: boolean; disabled?: boolean; readOnly?: boolean }) {
  return (
    <Field invalid={invalid} disabled={disabled}>
      <FieldLabel>
        <Switch defaultChecked={on} readOnly={readOnly} />
        Email notifications
      </FieldLabel>
    </Field>
  )
}
