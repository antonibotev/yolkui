import { Mail } from "lucide-react"
import type { ReactNode } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

const samples: Record<string, ReactNode> = {
  radio: (
    <RadioGroup defaultValue="light" aria-label="Appearance">
      <div className="flex items-center gap-2">
        <RadioGroupItem value="light" id="theme-light" />
        <Label htmlFor="theme-light">Always light</Label>
      </div>
    </RadioGroup>
  ),
  checkbox: (
    <div className="flex items-center gap-2">
      <Checkbox id="label-terms" defaultChecked />
      <Label htmlFor="label-terms">Accept the terms</Label>
    </div>
  ),
  disabled: (
    <div className="flex items-center gap-2">
      <Checkbox id="label-beta" disabled />
      <Label htmlFor="label-beta">Join the beta</Label>
    </div>
  ),
  field: (
    <Field className="w-70">
      <FieldLabel>Email</FieldLabel>
      <Input type="email" placeholder="you@example.com" leading={<Mail />} />
    </Field>
  ),
}

export function LabelSample({ sample = "checkbox" }: { sample?: string }) {
  return samples[sample]
}
