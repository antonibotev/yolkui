import type { ReactNode } from "react"
import { Field, FieldDescription, FieldError, FieldItem, FieldLabel, FieldLegend } from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

const choice = (value: string, label: string, description?: string) => (
  <FieldItem>
    <FieldLabel>
      <RadioGroupItem value={value} />
      {label}
    </FieldLabel>
    {description ? <FieldDescription>{description}</FieldDescription> : null}
  </FieldItem>
)

const samples: Record<string, ReactNode> = {
  vertical: (
    <Field>
      <RadioGroup defaultValue="standard">
        <FieldLegend>Delivery</FieldLegend>
        {choice("standard", "Standard")}
        {choice("express", "Express")}
        {choice("overnight", "Overnight")}
      </RadioGroup>
    </Field>
  ),
  descriptions: (
    <Field className="w-70">
      <RadioGroup defaultValue="pro">
        <FieldLegend>Plan</FieldLegend>
        {choice("hobby", "Hobby", "Free for personal projects, one seat.")}
        {choice("pro", "Pro", "Unlimited projects and up to ten seats, billed monthly.")}
      </RadioGroup>
    </Field>
  ),
  horizontal: (
    <Field>
      <RadioGroup defaultValue="comfortable" orientation="horizontal">
        <FieldLegend>Density</FieldLegend>
        {choice("compact", "Compact")}
        {choice("comfortable", "Comfortable")}
      </RadioGroup>
    </Field>
  ),
  invalid: (
    <Field invalid>
      <RadioGroup>
        <FieldLegend>Contact me by</FieldLegend>
        {choice("email", "Email")}
        {choice("phone", "Phone")}
      </RadioGroup>
      <FieldError match>Choose how we should reach you.</FieldError>
    </Field>
  ),
}

export function RadioGroupSample({ sample = "vertical" }: { sample?: string }) {
  return samples[sample]
}

/** One labelled circle for the states. */
export function RadioState({ on, invalid, disabled, readOnly }: { on?: boolean; invalid?: boolean; disabled?: boolean; readOnly?: boolean }) {
  return (
    <Field invalid={invalid} className="w-36">
      <RadioGroup defaultValue={on ? "one" : undefined} readOnly={readOnly} aria-label="Theme">
        <FieldItem>
          <FieldLabel>
            <RadioGroupItem value="one" disabled={disabled} />
            {disabled ? "Match the system" : "Always light"}
          </FieldLabel>
        </FieldItem>
      </RadioGroup>
    </Field>
  )
}
