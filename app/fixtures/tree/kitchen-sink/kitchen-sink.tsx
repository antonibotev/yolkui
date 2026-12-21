"use client"

import * as React from "react"

import TreeBasic from "@/components/examples/tree-basic"
import TreeControlled from "@/components/examples/tree-controlled"
import TreeDemo from "@/components/examples/tree-demo"
import TreeDisabled from "@/components/examples/tree-disabled"
import TreeLinks from "@/components/examples/tree-links"
import TreeRtl from "@/components/examples/tree-rtl"

/** Every variant on one page: the docs examples and the props they leave out. */
export function TreeKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["basic", <TreeBasic key="tree-basic" />],
    ["controlled", <TreeControlled key="tree-controlled" />],
    ["demo", <TreeDemo key="tree-demo" />],
    ["disabled", <TreeDisabled key="tree-disabled" />],
    ["links", <TreeLinks key="tree-links" />],
    ["rtl", <TreeRtl key="tree-rtl" />],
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
