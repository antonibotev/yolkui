"use client"

import * as React from "react"

import SkeletonCard from "@/components/examples/skeleton-card"
import SkeletonDemo from "@/components/examples/skeleton-demo"
import SkeletonForm from "@/components/examples/skeleton-form"
import SkeletonLoaded from "@/components/examples/skeleton-loaded"
import SkeletonRtl from "@/components/examples/skeleton-rtl"
import SkeletonTable from "@/components/examples/skeleton-table"
import SkeletonText from "@/components/examples/skeleton-text"

/** Every variant on one page: the docs examples and the props they leave out. */
export function SkeletonKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["card", <SkeletonCard key="skeleton-card" />],
    ["demo", <SkeletonDemo key="skeleton-demo" />],
    ["form", <SkeletonForm key="skeleton-form" />],
    ["loaded", <SkeletonLoaded key="skeleton-loaded" />],
    ["rtl", <SkeletonRtl key="skeleton-rtl" />],
    ["table", <SkeletonTable key="skeleton-table" />],
    ["text", <SkeletonText key="skeleton-text" />],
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
