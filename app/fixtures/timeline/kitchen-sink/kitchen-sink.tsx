"use client"

import * as React from "react"

import TimelineDemo from "@/components/examples/timeline-demo"
import TimelineHeadings from "@/components/examples/timeline-headings"
import TimelineHorizontal from "@/components/examples/timeline-horizontal"
import TimelineIcons from "@/components/examples/timeline-icons"
import TimelineRtl from "@/components/examples/timeline-rtl"
import TimelineStatus from "@/components/examples/timeline-status"

/** Every variant on one page: the docs examples and the props they leave out. */
export function TimelineKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <TimelineDemo key="timeline-demo" />],
    ["headings", <TimelineHeadings key="timeline-headings" />],
    ["horizontal", <TimelineHorizontal key="timeline-horizontal" />],
    ["icons", <TimelineIcons key="timeline-icons" />],
    ["rtl", <TimelineRtl key="timeline-rtl" />],
    ["status", <TimelineStatus key="timeline-status" />],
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
