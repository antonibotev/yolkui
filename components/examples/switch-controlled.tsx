"use client"

import * as React from "react"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Kbd } from "@/components/ui/kbd"
import { Switch } from "@/components/ui/switch"

/** checked and onCheckedChange hold the state, so the page can react to it at once. */
export default function SwitchControlled() {
  const [autoSave, setAutoSave] = React.useState(true)
  return (
    <Field className="max-w-xs">
      <FieldLabel>
        <Switch name="auto-save" checked={autoSave} onCheckedChange={setAutoSave} />
        Auto-save
      </FieldLabel>
      <FieldDescription>
        {autoSave ? (
          "Changes are saved as you type."
        ) : (
          <>
            Save with{" "}
            <Kbd className="-my-0.5">
              <span aria-hidden="true">⌘S</span>
              <span className="sr-only">Command S</span>
            </Kbd>{" "}
            when you are ready.
          </>
        )}
      </FieldDescription>
    </Field>
  )
}
