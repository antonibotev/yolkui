"use client"

import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"

import ButtonGroupDemo from "@/components/examples/button-group-demo"
import ButtonGroupInput from "@/components/examples/button-group-input"
import ButtonGroupInputSoft from "@/components/examples/button-group-input-soft"
import ButtonGroupOrientation from "@/components/examples/button-group-orientation"
import ButtonGroupPill from "@/components/examples/button-group-pill"
import ButtonGroupSeparatorExample from "@/components/examples/button-group-separator"
import ButtonGroupSoft from "@/components/examples/button-group-soft"
import ButtonGroupVariants from "@/components/examples/button-group-variants"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"

/** Every variant on one page: the docs examples and the cases they leave out. */
export function ButtonGroupKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <ButtonGroupDemo key="demo" />],
    ["variants", <ButtonGroupVariants key="variants" />],
    ["soft", <ButtonGroupSoft key="soft" />],
    ["pill", <ButtonGroupPill key="pill" />],
    ["separator", <ButtonGroupSeparatorExample key="separator" />],
    ["orientation", <ButtonGroupOrientation key="orientation" />],
    ["input", <ButtonGroupInput key="input" />],
    ["input soft", <ButtonGroupInputSoft key="input-soft" />],
    [
      "disabled inside",
      <ButtonGroup key="disabled" aria-label="Pages">
        <Button variant="outline">Previous</Button>
        <Button variant="outline" disabled>
          Next
        </Button>
      </ButtonGroup>,
    ],
    [
      "rtl",
      <DirectionProvider key="rtl" direction="rtl">
        <div dir="rtl" lang="ar">
          <ButtonGroup aria-label="الملف">
            <Button variant="outline">أرشفة</Button>
            <Button variant="outline">تقرير</Button>
            <Button variant="outline">حذف</Button>
          </ButtonGroup>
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
