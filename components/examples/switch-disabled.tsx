import { Field, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

/**
 * A disabled switch keeps focus and pointer events (aria-disabled), so a tooltip
 * can say why, on hover and on keyboard focus.
 */
export default function SwitchDisabled() {
  return (
    <div className="flex flex-col gap-4">
      <Field>
        <FieldLabel>
          <Tooltip>
            <TooltipTrigger render={<Switch name="audit" disabled />} />
            <TooltipContent>Available on the Business plan</TooltipContent>
          </Tooltip>
          Audit log
        </FieldLabel>
      </Field>
      <Field>
        <FieldLabel>
          <Switch name="encryption" defaultChecked disabled />
          Encryption at rest
        </FieldLabel>
      </Field>
    </div>
  )
}
