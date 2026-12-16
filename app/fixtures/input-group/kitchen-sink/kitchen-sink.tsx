"use client"

import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"

import InputGroupAddons from "@/components/examples/input-group-addons"
import InputGroupSizes from "@/components/examples/input-group-sizes"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText } from "@/components/ui/input-group"

function XIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden="true">
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  )
}

function Controlled() {
  const [value, setValue] = React.useState("yolk")
  return (
    <InputGroup>
      <InputGroupInput aria-label="Controlled workspace" value={value} onValueChange={setValue} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton aria-label="Clear workspace" onClick={() => setValue("")}>
          <XIcon />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function InputGroupKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["addons", <InputGroupAddons key="addons" />],
    ["sizes", <InputGroupSizes key="sizes" />],
    ["controlled", <Controlled key="controlled" />],
    [
      "invalid",
      <Field key="invalid" invalid>
        <FieldLabel>Domain</FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput defaultValue="yolk ui" />
        </InputGroup>
        <FieldError match>Use letters, numbers and hyphens only.</FieldError>
      </Field>,
    ],
    [
      "disabled",
      <InputGroup key="disabled">
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Disabled site" defaultValue="yolkui.com" disabled />
      </InputGroup>,
    ],
    [
      "rtl",
      <DirectionProvider key="rtl" direction="rtl">
        <div dir="rtl" lang="ar">
          <InputGroup>
            <InputGroupInput aria-label="عنوان مساحة العمل" defaultValue="yolkui" />
            <InputGroupAddon>
              <InputGroupText>https://</InputGroupText>
            </InputGroupAddon>
            <InputGroupAddon align="inline-end">
              <InputGroupButton aria-label="مسح">
                <XIcon />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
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
