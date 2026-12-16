"use client"

import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"

import NativeSelectDemo from "@/components/examples/native-select-demo"
import NativeSelectDisabled from "@/components/examples/native-select-disabled"
import NativeSelectGroup from "@/components/examples/native-select-group"
import NativeSelectGroups from "@/components/examples/native-select-groups"
import NativeSelectInvalid from "@/components/examples/native-select-invalid"
import NativeSelectSizes from "@/components/examples/native-select-sizes"
import NativeSelectVariants from "@/components/examples/native-select-variants"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

function Controlled() {
  const [value, setValue] = React.useState("newest")
  return (
    <div className="flex items-center gap-3">
      <NativeSelect aria-label="Controlled sort" value={value} onValueChange={setValue}>
        <NativeSelectOption value="newest">Newest first</NativeSelectOption>
        <NativeSelectOption value="oldest">Oldest first</NativeSelectOption>
      </NativeSelect>
      <output data-testid="controlled-value">{value}</output>
    </div>
  )
}

function Invalid({ variant }: { variant: "outline" | "secondary" }) {
  return (
    <NativeSelect aria-label={`Invalid ${variant}`} variant={variant} aria-invalid defaultValue="a">
      <NativeSelectOption value="a">Pick again</NativeSelectOption>
    </NativeSelect>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function NativeSelectKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <NativeSelectDemo key="demo" />],
    ["variants", <NativeSelectVariants key="variants" />],
    ["sizes", <NativeSelectSizes key="sizes" />],
    ["groups", <NativeSelectGroups key="groups" />],
    ["invalid", <NativeSelectInvalid key="invalid" />],
    [
      "invalid variants",
      <div key="invalid-variants" className="flex gap-3">
        <Invalid variant="outline" />
        <Invalid variant="secondary" />
      </div>,
    ],
    ["disabled", <NativeSelectDisabled key="disabled" />],
    ["button group", <NativeSelectGroup key="button-group" />],
    ["controlled", <Controlled key="controlled" />],
    [
      "rtl",
      <DirectionProvider key="rtl" direction="rtl">
        <div dir="rtl" lang="ar">
          <NativeSelect aria-label="الترتيب" defaultValue="new">
            <NativeSelectOption value="new">الأحدث أولاً</NativeSelectOption>
            <NativeSelectOption value="old">الأقدم أولاً</NativeSelectOption>
          </NativeSelect>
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
