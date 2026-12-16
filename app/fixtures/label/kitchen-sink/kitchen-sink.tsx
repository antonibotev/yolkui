"use client"

import * as React from "react"

import LabelCheckbox from "@/components/examples/label-checkbox"
import LabelDemo from "@/components/examples/label-demo"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

/** Every variant on one page: the docs examples and the controls they leave out. */
export function LabelKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <LabelDemo key="demo" />],
    ["checkbox", <LabelCheckbox key="checkbox" />],
    [
      "switch",
      <div key="switch" className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Switch id="label-wifi" defaultChecked />
          <Label htmlFor="label-wifi">Wi-Fi</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch id="label-airplane" readOnly />
          <Label htmlFor="label-airplane">Airplane mode</Label>
        </div>
      </div>,
    ],
    [
      "text field",
      <div key="text" className="flex flex-col gap-1.5">
        <Label htmlFor="label-city">City</Label>
        <Input id="label-city" />
      </div>,
    ],
    [
      "rtl",
      <div key="rtl" dir="rtl" lang="ar" className="flex items-center gap-2">
        <Switch id="label-ar" />
        <Label htmlFor="label-ar">الإشعارات</Label>
      </div>,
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
