"use client"

import * as React from "react"

import SegmentedControlDemo from "@/components/examples/segmented-control-demo"
import SegmentedControlDisabled from "@/components/examples/segmented-control-disabled"
import SegmentedControlFullWidth from "@/components/examples/segmented-control-full-width"
import SegmentedControlIcons from "@/components/examples/segmented-control-icons"
import SegmentedControlRtl from "@/components/examples/segmented-control-rtl"
import SegmentedControlSizes from "@/components/examples/segmented-control-sizes"
import { FieldLegend, FieldSet } from "@/components/ui/field"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"

function Controlled() {
  const [value, setValue] = React.useState("list")
  return (
    <div className="flex items-center gap-3">
      <SegmentedControl aria-label="Layout" value={value} onValueChange={setValue}>
        <SegmentedControlItem value="list">List</SegmentedControlItem>
        <SegmentedControlItem value="columns">Columns</SegmentedControlItem>
      </SegmentedControl>
      <output data-testid="controlled-value">{value}</output>
    </div>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function SegmentedControlKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <SegmentedControlDemo key="demo" />],
    ["sizes", <SegmentedControlSizes key="sizes" />],
    ["icons", <SegmentedControlIcons key="icons" />],
    ["full width", <SegmentedControlFullWidth key="full-width" />],
    ["disabled", <SegmentedControlDisabled key="disabled" />],
    ["rtl", <SegmentedControlRtl key="rtl" />],
    ["controlled", <Controlled key="controlled" />],
    [
      "read only",
      <SegmentedControl key="read-only" aria-label="Plan" defaultValue="team" readOnly>
        <SegmentedControlItem value="solo">Solo</SegmentedControlItem>
        <SegmentedControlItem value="team">Team</SegmentedControlItem>
      </SegmentedControl>,
    ],
    [
      "disabled control",
      <SegmentedControl key="disabled-control" aria-label="Region" defaultValue="eu" disabled>
        <SegmentedControlItem value="eu">Europe</SegmentedControlItem>
        <SegmentedControlItem value="us">Americas</SegmentedControlItem>
      </SegmentedControl>,
    ],
    [
      "in a fieldset",
      <FieldSet key="fieldset">
        <FieldLegend>Units</FieldLegend>
        <SegmentedControl defaultValue="metric" name="units">
          <SegmentedControlItem value="metric">Metric</SegmentedControlItem>
          <SegmentedControlItem value="imperial">Imperial</SegmentedControlItem>
        </SegmentedControl>
      </FieldSet>,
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
