"use client"

import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"

import TextareaDemo from "@/components/examples/textarea-demo"
import TextareaRows from "@/components/examples/textarea-rows"
import TextareaStates from "@/components/examples/textarea-states"
import { Field, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"

function Controlled() {
  const [value, setValue] = React.useState("")
  return (
    <Field>
      <FieldLabel>Controlled message</FieldLabel>
      <Textarea value={value} onChange={(event) => setValue(event.target.value)} />
      <output data-testid="controlled-count">{value.length}</output>
    </Field>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function TextareaKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <TextareaDemo key="demo" />],
    ["states", <TextareaStates key="states" />],
    ["rows", <TextareaRows key="rows" />],
    ["controlled", <Controlled key="controlled" />],
    [
      "rtl",
      <DirectionProvider key="rtl" direction="rtl">
        <div dir="rtl" lang="ar">
          <Field>
            <FieldLabel>ملاحظات</FieldLabel>
            <Textarea defaultValue="أرسل الإصدار غدًا." />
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
