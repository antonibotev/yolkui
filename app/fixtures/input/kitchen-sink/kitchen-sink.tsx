"use client"

import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"

import InputAddons from "@/components/examples/input-addons"
import InputFile from "@/components/examples/input-file"
import InputForm from "@/components/examples/input-form"
import InputPill from "@/components/examples/input-pill"
import InputSizes from "@/components/examples/input-sizes"
import InputStates from "@/components/examples/input-states"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input, PasswordInput, SearchInput } from "@/components/ui/input"

function Controlled() {
  const [value, setValue] = React.useState("Ada")
  return (
    <Field>
      <FieldLabel>Controlled name</FieldLabel>
      <Input value={value} onValueChange={setValue} />
      <output data-testid="controlled-echo">{value}</output>
    </Field>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function InputKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["states", <InputStates key="states" />],
    ["sizes", <InputSizes key="sizes" />],
    ["pill", <InputPill key="pill" />],
    ["addons", <InputAddons key="addons" />],
    ["form", <InputForm key="form" />],
    ["file", <InputFile key="file" />],
    ["controlled", <Controlled key="controlled" />],
    [
      "disabled addons",
      <div key="disabled-addons" className="flex flex-wrap gap-4">
        <PasswordInput aria-label="Disabled password" disabled className="w-60" />
        <SearchInput aria-label="Disabled search" disabled defaultValue="Card" className="w-60" />
      </div>,
    ],
    [
      "rtl",
      <DirectionProvider key="rtl" direction="rtl">
        <div dir="rtl" lang="ar" className="flex flex-col gap-4">
          <SearchInput aria-label="بحث" defaultValue="زر" className="w-60" />
          <PasswordInput aria-label="كلمة المرور" defaultValue="secret" className="w-60" />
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
