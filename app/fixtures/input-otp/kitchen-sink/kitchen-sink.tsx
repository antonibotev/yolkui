"use client"

import * as React from "react"

import InputOtpAlphanumeric from "@/components/examples/input-otp-alphanumeric"
import InputOtpControlled from "@/components/examples/input-otp-controlled"
import InputOtpDemo from "@/components/examples/input-otp-demo"
import InputOtpForm from "@/components/examples/input-otp-form"
import InputOtpFourDigits from "@/components/examples/input-otp-four-digits"
import InputOtpRtl from "@/components/examples/input-otp-rtl"
import InputOtpSizes from "@/components/examples/input-otp-sizes"
import InputOtpStates from "@/components/examples/input-otp-states"

/** Every variant on one page: the docs examples and the props they leave out. */
export function InputOtpKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["alphanumeric", <InputOtpAlphanumeric key="input-otp-alphanumeric" />],
    ["controlled", <InputOtpControlled key="input-otp-controlled" />],
    ["demo", <InputOtpDemo key="input-otp-demo" />],
    ["form", <InputOtpForm key="input-otp-form" />],
    ["four digits", <InputOtpFourDigits key="input-otp-four-digits" />],
    ["rtl", <InputOtpRtl key="input-otp-rtl" />],
    ["sizes", <InputOtpSizes key="input-otp-sizes" />],
    ["states", <InputOtpStates key="input-otp-states" />],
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
