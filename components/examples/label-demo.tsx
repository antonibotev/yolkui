import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

/** Outside a Field, a Label after the control points at it with htmlFor. */
export default function LabelDemo() {
  return (
    <RadioGroup name="theme" defaultValue="light" aria-label="Appearance">
      <div className="flex items-center gap-2">
        <RadioGroupItem value="light" id="theme-light" />
        <Label htmlFor="theme-light">Always light</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="dark" id="theme-dark" />
        <Label htmlFor="theme-dark">Always dark</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="system" id="theme-system" disabled />
        <Label htmlFor="theme-system">Match the system</Label>
      </div>
    </RadioGroup>
  )
}
