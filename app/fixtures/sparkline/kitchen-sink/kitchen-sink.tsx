"use client"

import * as React from "react"

import SparklineDemo from "@/components/examples/sparkline-demo"
import SparklineGaps from "@/components/examples/sparkline-gaps"
import SparklineRtl from "@/components/examples/sparkline-rtl"
import SparklineTable from "@/components/examples/sparkline-table"

/** Every variant on one page: the docs examples and the props they leave out. */
export function SparklineKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <SparklineDemo key="sparkline-demo" />],
    ["gaps", <SparklineGaps key="sparkline-gaps" />],
    ["rtl", <SparklineRtl key="sparkline-rtl" />],
    ["table", <SparklineTable key="sparkline-table" />],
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
