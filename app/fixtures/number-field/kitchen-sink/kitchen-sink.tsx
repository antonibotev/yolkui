"use client"

import * as React from "react"

import NumberFieldDemo from "@/components/examples/number-field-demo"
import NumberFieldEnd from "@/components/examples/number-field-end"
import NumberFieldFormat from "@/components/examples/number-field-format"
import NumberFieldRtl from "@/components/examples/number-field-rtl"
import NumberFieldScrub from "@/components/examples/number-field-scrub"
import NumberFieldSizes from "@/components/examples/number-field-sizes"
import NumberFieldStates from "@/components/examples/number-field-states"
import NumberFieldStep from "@/components/examples/number-field-step"

/** Every variant on one page: the docs examples and the props they leave out. */
export function NumberFieldKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <NumberFieldDemo key="number-field-demo" />],
    ["end", <NumberFieldEnd key="number-field-end" />],
    ["format", <NumberFieldFormat key="number-field-format" />],
    ["rtl", <NumberFieldRtl key="number-field-rtl" />],
    ["scrub", <NumberFieldScrub key="number-field-scrub" />],
    ["sizes", <NumberFieldSizes key="number-field-sizes" />],
    ["states", <NumberFieldStates key="number-field-states" />],
    ["step", <NumberFieldStep key="number-field-step" />],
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
