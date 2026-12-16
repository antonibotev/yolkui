"use client"

import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"

import SwitchControlled from "@/components/examples/switch-controlled"
import SwitchDemo from "@/components/examples/switch-demo"
import SwitchDisabled from "@/components/examples/switch-disabled"
import SwitchInvalid from "@/components/examples/switch-invalid"
import SwitchReadOnly from "@/components/examples/switch-readonly"
import SwitchSettings from "@/components/examples/switch-settings"
import SwitchSizes from "@/components/examples/switch-sizes"
import { Field, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"

/** Every variant on one page: the docs examples and the props they leave out. */
export function SwitchKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <SwitchDemo key="demo" />],
    ["settings", <SwitchSettings key="settings" />],
    ["controlled", <SwitchControlled key="controlled" />],
    ["sizes", <SwitchSizes key="sizes" />],
    ["invalid", <SwitchInvalid key="invalid" />],
    ["disabled", <SwitchDisabled key="disabled" />],
    ["read-only", <SwitchReadOnly key="read-only" />],
    [
      "group",
      <FieldSet key="group">
        <FieldLegend>Alerts</FieldLegend>
        {["Email", "Push"].map((label) => (
          <Field key={label}>
            <FieldLabel>
              <Switch name={label.toLowerCase()} defaultChecked={label === "Email"} />
              {label}
            </FieldLabel>
          </Field>
        ))}
      </FieldSet>,
    ],
    [
      "invalid on, small disabled",
      <div key="more" className="flex flex-col gap-4">
        <Field invalid>
          <FieldLabel>
            <Switch defaultChecked />
            On but invalid
          </FieldLabel>
        </Field>
        <Field>
          <FieldLabel>
            <Switch size="sm" disabled defaultChecked />
            Small and disabled
          </FieldLabel>
        </Field>
      </div>,
    ],
    [
      "rtl",
      <DirectionProvider key="rtl" direction="rtl">
        <div dir="rtl" lang="ar">
          <Field>
            <FieldLabel>
              <Switch name="ar-wifi" defaultChecked />
              الواي فاي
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
