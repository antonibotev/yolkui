"use client"

import * as React from "react"

import SpinnerAlone from "@/components/examples/spinner-alone"
import SpinnerBadge from "@/components/examples/spinner-badge"
import SpinnerButton from "@/components/examples/spinner-button"
import SpinnerColor from "@/components/examples/spinner-color"
import SpinnerDemo from "@/components/examples/spinner-demo"
import SpinnerInputGroup from "@/components/examples/spinner-input-group"
import SpinnerRtl from "@/components/examples/spinner-rtl"
import SpinnerSize from "@/components/examples/spinner-size"

/** Every variant on one page: the docs examples and the props they leave out. */
export function SpinnerKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["alone", <SpinnerAlone key="spinner-alone" />],
    ["badge", <SpinnerBadge key="spinner-badge" />],
    ["button", <SpinnerButton key="spinner-button" />],
    ["color", <SpinnerColor key="spinner-color" />],
    ["demo", <SpinnerDemo key="spinner-demo" />],
    ["input group", <SpinnerInputGroup key="spinner-input-group" />],
    ["rtl", <SpinnerRtl key="spinner-rtl" />],
    ["size", <SpinnerSize key="spinner-size" />],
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
