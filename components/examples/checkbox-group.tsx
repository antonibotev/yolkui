"use client"

import * as React from "react"
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox"
import { Field, FieldLabel, FieldLegend } from "@/components/ui/field"

const activity = [
  { value: "mentions", label: "Mentions" },
  { value: "comments", label: "Comments" },
  { value: "followers", label: "New followers" },
]

/**
 * A parent checks or clears every child and is mixed while only some are checked.
 * The group needs a controlled value and allValues for that. Each child carries the
 * name, so a form submits one notify entry per checked child; the parent submits nothing.
 */
export default function CheckboxGroupExample() {
  const [value, setValue] = React.useState(["mentions", "comments"])
  return (
    <CheckboxGroup value={value} onValueChange={setValue} allValues={activity.map((item) => item.value)}>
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
              <Checkbox name="notify" value={item.value} />
              {item.label}
            </FieldLabel>
          </Field>
        ))}
      </div>
    </CheckboxGroup>
  )
}
