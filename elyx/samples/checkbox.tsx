import type { ReactNode } from "react"
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox"
import { Field, FieldDescription, FieldError, FieldLabel, FieldLegend } from "@/components/ui/field"

const activity = [
  { value: "mentions", label: "Mentions" },
  { value: "comments", label: "Comments" },
  { value: "followers", label: "New followers" },
]

const samples: Record<string, ReactNode> = {
  description: (
    <Field className="w-70">
      <FieldLabel>
        <Checkbox />
        Product updates
      </FieldLabel>
      <FieldDescription>A short email when something new ships, at most once a month.</FieldDescription>
    </Field>
  ),
  invalid: (
    <Field invalid className="w-70">
      <FieldLabel>
        <Checkbox />I agree to the terms
      </FieldLabel>
      <FieldError match>Accept the terms to continue.</FieldError>
    </Field>
  ),
  group: (
    <CheckboxGroup value={["mentions", "comments"]} allValues={activity.map((item) => item.value)}>
      <FieldLegend>Notify me about</FieldLegend>
      <Field>
        <FieldLabel>
          <Checkbox parent />
          All activity
        </FieldLabel>
      </Field>
      <div className="flex flex-col gap-3 ps-6">
        {activity.map((item) => (
          <Field key={item.value}>
            <FieldLabel>
              <Checkbox value={item.value} />
              {item.label}
            </FieldLabel>
          </Field>
        ))}
      </div>
    </CheckboxGroup>
  ),
}

export function CheckboxSample({ sample = "description" }: { sample?: string }) {
  return samples[sample]
}

/** One labelled box for the states. */
export function CheckboxState({ on, mixed, invalid, disabled, readOnly }: { on?: boolean; mixed?: boolean; invalid?: boolean; disabled?: boolean; readOnly?: boolean }) {
  return (
    <Field invalid={invalid} disabled={disabled}>
      <FieldLabel>
        <Checkbox defaultChecked={on} indeterminate={mixed} readOnly={readOnly} />
        {mixed ? "All activity" : invalid ? "I agree to the terms" : "Remember this device"}
      </FieldLabel>
    </Field>
  )
}
