"use client"

import * as React from "react"

import MeterBarOnly from "@/components/examples/meter-bar-only"
import MeterCard from "@/components/examples/meter-card"
import MeterDemo from "@/components/examples/meter-demo"
import MeterFormat from "@/components/examples/meter-format"
import MeterRtl from "@/components/examples/meter-rtl"
import MeterTones from "@/components/examples/meter-tones"

/** Every variant on one page: the docs examples and the props they leave out. */
export function MeterKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["bar only", <MeterBarOnly key="meter-bar-only" />],
    ["card", <MeterCard key="meter-card" />],
    ["demo", <MeterDemo key="meter-demo" />],
    ["format", <MeterFormat key="meter-format" />],
    ["rtl", <MeterRtl key="meter-rtl" />],
    ["tones", <MeterTones key="meter-tones" />],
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
