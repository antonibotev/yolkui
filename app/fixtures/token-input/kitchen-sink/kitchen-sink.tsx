"use client"

import * as React from "react"

import TokenInputDemo from "@/components/examples/token-input-demo"
import TokenInputDisabled from "@/components/examples/token-input-disabled"
import TokenInputForm from "@/components/examples/token-input-form"
import TokenInputMax from "@/components/examples/token-input-max"
import TokenInputRtl from "@/components/examples/token-input-rtl"
import TokenInputSizes from "@/components/examples/token-input-sizes"
import TokenInputValidate from "@/components/examples/token-input-validate"

/** Every variant on one page: the docs examples and the props they leave out. */
export function TokenInputKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <TokenInputDemo key="token-input-demo" />],
    ["disabled", <TokenInputDisabled key="token-input-disabled" />],
    ["form", <TokenInputForm key="token-input-form" />],
    ["max", <TokenInputMax key="token-input-max" />],
    ["rtl", <TokenInputRtl key="token-input-rtl" />],
    ["sizes", <TokenInputSizes key="token-input-sizes" />],
    ["validate", <TokenInputValidate key="token-input-validate" />],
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
