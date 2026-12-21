"use client"

import * as React from "react"

import ResizableCollapsible from "@/components/examples/resizable-collapsible"
import ResizableDemo from "@/components/examples/resizable-demo"
import ResizableDisabled from "@/components/examples/resizable-disabled"
import ResizableHandle from "@/components/examples/resizable-handle"
import ResizableRtl from "@/components/examples/resizable-rtl"
import ResizableSizes from "@/components/examples/resizable-sizes"
import ResizableVertical from "@/components/examples/resizable-vertical"
import { ResizableHandle as Handle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"

function ThreePanels() {
  return (
    <div className="h-40 w-full max-w-xl overflow-hidden rounded-lg border border-border">
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel defaultSize="25%" minSize="10%">
          <div className="p-3 font-sans text-body-sm">One</div>
        </ResizablePanel>
        <Handle aria-label="Resize one" />
        <ResizablePanel minSize="10%">
          <div className="p-3 font-sans text-body-sm">Two</div>
        </ResizablePanel>
        <Handle aria-label="Resize two" />
        <ResizablePanel defaultSize="25%" minSize="10%">
          <div className="p-3 font-sans text-body-sm">Three</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function ResizableKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["collapsible", <ResizableCollapsible key="resizable-collapsible" />],
    ["demo", <ResizableDemo key="resizable-demo" />],
    ["disabled", <ResizableDisabled key="resizable-disabled" />],
    ["handle", <ResizableHandle key="resizable-handle" />],
    ["rtl", <ResizableRtl key="resizable-rtl" />],
    ["sizes", <ResizableSizes key="resizable-sizes" />],
    ["vertical", <ResizableVertical key="resizable-vertical" />],
    ["three panels", <ThreePanels key="three" />],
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
