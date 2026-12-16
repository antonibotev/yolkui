import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldLabel } from "@/components/ui/field"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

/**
 * A disabled checkbox keeps focus and pointer events (aria-disabled), so a tooltip
 * can say why, on hover and on keyboard focus.
 */
export default function CheckboxDisabled() {
  return (
    <div className="flex flex-col gap-4">
      <Field>
        <FieldLabel>
          <Tooltip>
            <TooltipTrigger render={<Checkbox name="sso" disabled />} />
            <TooltipContent>Available on the Business plan</TooltipContent>
          </Tooltip>
          Require single sign-on
        </FieldLabel>
      </Field>
      <Field>
        <FieldLabel>
          <Checkbox name="backups" defaultChecked disabled />
          Daily backups
        </FieldLabel>
      </Field>
    </div>
  )
}
