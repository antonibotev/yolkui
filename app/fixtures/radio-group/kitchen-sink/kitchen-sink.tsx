"use client"

import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"

import RadioGroupDemo from "@/components/examples/radio-group-demo"
import RadioGroupDescriptions from "@/components/examples/radio-group-descriptions"
import RadioGroupDisabled from "@/components/examples/radio-group-disabled"
import RadioGroupHorizontal from "@/components/examples/radio-group-horizontal"
import RadioGroupInvalid from "@/components/examples/radio-group-invalid"
import RadioGroupReadOnly from "@/components/examples/radio-group-read-only"
import { Field, FieldItem, FieldLabel, FieldLegend } from "@/components/ui/field"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

function Options({ legend, values, ...props }: React.ComponentProps<typeof RadioGroup> & { legend: string; values: string[] }) {
  return (
    <Field>
      <RadioGroup {...props}>
        <FieldLegend>{legend}</FieldLegend>
        {values.map((label) => (
          <FieldItem key={label}>
            <FieldLabel>
              <RadioGroupItem value={label} />
              {label}
            </FieldLabel>
          </FieldItem>
        ))}
      </RadioGroup>
    </Field>
  )
}

function Controlled() {
  const [value, setValue] = React.useState("Small")
  return <Options legend={`Size, ${value}`} values={["Small", "Medium", "Large"]} value={value} onValueChange={(next) => setValue(next as string)} />
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function RadioGroupKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <RadioGroupDemo key="demo" />],
    ["descriptions", <RadioGroupDescriptions key="descriptions" />],
    ["horizontal", <RadioGroupHorizontal key="horizontal" />],
    ["invalid", <RadioGroupInvalid key="invalid" />],
    ["disabled", <RadioGroupDisabled key="disabled" />],
    ["read-only", <RadioGroupReadOnly key="read-only" />],
    ["controlled", <Controlled key="controlled" />],
    ["none chosen", <Options key="none" legend="Color" values={["Red", "Green", "Blue"]} />],
    ["disabled group", <Options key="disabled-group" legend="Seats" values={["One", "Two"]} defaultValue="One" disabled />],
    [
      "sibling labels",
      <RadioGroup key="sibling" aria-label="Theme" defaultValue="light" className="gap-2">
        {["light", "dark"].map((value) => (
          <div key={value} className="flex items-center gap-2">
            <RadioGroupItem id={`theme-${value}`} value={value} />
            <Label htmlFor={`theme-${value}`}>{value === "light" ? "Light theme" : "Dark theme"}</Label>
          </div>
        ))}
      </RadioGroup>,
    ],
    [
      "rtl",
      <DirectionProvider key="rtl" direction="rtl">
        <div dir="rtl" lang="ar">
          <Options legend="التوصيل" values={["عادي", "سريع"]} defaultValue="عادي" orientation="horizontal" />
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
