"use client"

import * as React from "react"

import SliderDemo from "@/components/examples/slider-demo"
import SliderField from "@/components/examples/slider-field"
import SliderMarkLabels from "@/components/examples/slider-mark-labels"
import SliderMarks from "@/components/examples/slider-marks"
import SliderProgress from "@/components/examples/slider-progress"
import SliderRange from "@/components/examples/slider-range"
import SliderRtl from "@/components/examples/slider-rtl"
import SliderVertical from "@/components/examples/slider-vertical"
import { Field, FieldError } from "@/components/ui/field"
import { Slider, SliderLabel, SliderValue } from "@/components/ui/slider"

function Controlled() {
  const [value, setValue] = React.useState(20)
  return (
    <Slider value={value} onValueChange={(next) => setValue(next as number)} className="max-w-sm">
      <SliderLabel>Controlled</SliderLabel>
      <SliderValue />
      <output data-testid="controlled-value" className="sr-only">
        {value}
      </output>
    </Slider>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function SliderKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <SliderDemo key="demo" />],
    ["range", <SliderRange key="range" />],
    ["marks", <SliderMarks key="marks" />],
    ["mark labels", <SliderMarkLabels key="mark-labels" />],
    ["progress", <SliderProgress key="progress" />],
    ["field", <SliderField key="field" />],
    ["vertical", <SliderVertical key="vertical" />],
    ["rtl", <SliderRtl key="rtl" />],
    ["controlled", <Controlled key="controlled" />],
    [
      "invalid",
      <Field key="invalid" invalid>
        <Slider defaultValue={[90]} className="max-w-sm">
          <SliderLabel>Budget</SliderLabel>
          <SliderValue />
        </Slider>
        <FieldError match>Keep it under 80.</FieldError>
      </Field>,
    ],
    ["ends", <Slider key="ends" defaultValue={[0, 100]} getAriaLabel={(i) => (i === 0 ? "From" : "To")} className="max-w-sm" />],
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
