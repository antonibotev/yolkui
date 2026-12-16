"use client"

import * as React from "react"
import { Check } from "lucide-react"

import BadgeIcons from "@/components/examples/badge-icons"
import BadgeLink from "@/components/examples/badge-link"
import BadgeSizes from "@/components/examples/badge-sizes"
import BadgeTones from "@/components/examples/badge-tones"
import { Badge } from "@/components/ui/badge"

/** Every variant on one page: the docs examples and the props they leave out. */
export function BadgeKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["tones", <BadgeTones key="tones" />],
    ["sizes", <BadgeSizes key="sizes" />],
    ["icons", <BadgeIcons key="icons" />],
    ["link", <BadgeLink key="link" />],
    [
      "shadcn variants",
      <div key="variants" className="flex flex-wrap gap-3">
        <Badge variant="default">Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="destructive">Destructive</Badge>
        <Badge variant="outline">Outline</Badge>
      </div>,
    ],
    [
      "as a button",
      <div key="button" className="flex flex-wrap gap-3">
        <Badge tone="info" render={<button type="button" />}>
          Filter: open
        </Badge>
        <Badge tone="info" render={<button type="button" disabled />}>
          Filter: closed
        </Badge>
      </div>,
    ],
    [
      "rtl",
      <div key="rtl" dir="rtl" lang="ar" className="flex gap-3">
        <Badge tone="success">
          <Check />
          مدفوع
        </Badge>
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
