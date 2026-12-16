"use client"

import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"

import CheckboxDemo from "@/components/examples/checkbox-demo"
import CheckboxDisabled from "@/components/examples/checkbox-disabled"
import CheckboxGroupExample from "@/components/examples/checkbox-group"
import CheckboxInvalid from "@/components/examples/checkbox-invalid"
import CheckboxReadOnly from "@/components/examples/checkbox-read-only"
import LabelCheckbox from "@/components/examples/label-checkbox"
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox"
import { Field, FieldItem, FieldLabel, FieldLegend } from "@/components/ui/field"

function Controlled() {
  const [checked, setChecked] = React.useState(false)
  return (
    <Field>
      <FieldLabel>
        <Checkbox checked={checked} onCheckedChange={setChecked} />
        Controlled, {checked ? "on" : "off"}
      </FieldLabel>
    </Field>
  )
}

/** A "select all" that is mixed until clicked, as a table's header box: indeterminate is the app's to clear. */
function SelectAll() {
  const [state, setState] = React.useState<"some" | "all" | "none">("some")
  return (
    <Field>
      <FieldLabel>
        <Checkbox
          indeterminate={state === "some"}
          checked={state === "all"}
          onCheckedChange={(checked) => setState(checked ? "all" : state === "some" ? "all" : "none")}
        />
        Some rows selected
      </FieldLabel>
    </Field>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function CheckboxKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <CheckboxDemo key="demo" />],
    ["group", <CheckboxGroupExample key="group" />],
    ["invalid", <CheckboxInvalid key="invalid" />],
    ["disabled", <CheckboxDisabled key="disabled" />],
    ["read-only", <CheckboxReadOnly key="read-only" />],
    ["sibling label", <LabelCheckbox key="sibling" />],
    ["controlled", <Controlled key="controlled" />],
    [
      "mixed, invalid checked",
      <div key="mixed" className="flex flex-col gap-3">
        <SelectAll />
        <Field invalid>
          <FieldLabel>
            <Checkbox defaultChecked />
            Checked but invalid
          </FieldLabel>
        </Field>
      </div>,
    ],
    [
      "disabled group",
      <CheckboxGroup key="disabled-group" disabled defaultValue={["cheese"]}>
        <FieldLegend>Toppings</FieldLegend>
        {["Cheese", "Olives"].map((label) => (
          <FieldItem key={label}>
            <FieldLabel>
              <Checkbox name="topping" value={label.toLowerCase()} />
              {label}
            </FieldLabel>
          </FieldItem>
        ))}
      </CheckboxGroup>,
    ],
    [
      "rtl",
      <DirectionProvider key="rtl" direction="rtl">
        <div dir="rtl" lang="ar">
          <Field>
            <FieldLabel>
              <Checkbox name="ar-remember" />
              تذكر هذا الجهاز
            </FieldLabel>
          </Field>
        </div>
      </DirectionProvider>,
    ],
  ]
  return (
    <div className="flex flex-col gap-12">
      {variants.map(([name, node]) => (
        <section key={name} aria-label={name} data-variant={name}>
          {node}
        </section>
      ))}
    </div>
  )
}
