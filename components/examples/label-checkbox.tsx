import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

/** After a Checkbox, a Label fades with a disabled one and shows the not-allowed cursor. */
export default function LabelCheckbox() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Checkbox id="label-terms" defaultChecked />
        <Label htmlFor="label-terms">Accept the terms</Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="label-beta" disabled />
        <Label htmlFor="label-beta">Join the beta</Label>
      </div>
    </div>
  )
}
