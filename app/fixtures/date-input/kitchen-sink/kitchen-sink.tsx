"use client"

import * as React from "react"

import DateInputControlled from "@/components/examples/date-input-controlled"
import DateInputDemo from "@/components/examples/date-input-demo"
import DateInputForm from "@/components/examples/date-input-form"
import DateInputLocale from "@/components/examples/date-input-locale"
import DateInputRange from "@/components/examples/date-input-range"
import DateInputRtl from "@/components/examples/date-input-rtl"
import DateInputSizes from "@/components/examples/date-input-sizes"
import DateInputStates from "@/components/examples/date-input-states"
import DateInputTime from "@/components/examples/date-input-time"
import DateInputUnavailable from "@/components/examples/date-input-unavailable"
import { DateInput } from "@/components/ui/date-input"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

/** Every variant on one page: the docs examples and the props they leave out. */
export function DateInputKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <DateInputDemo key="demo" />],
    ["sizes", <DateInputSizes key="sizes" />],
    ["time", <DateInputTime key="time" />],
    ["locale", <DateInputLocale key="locale" />],
    ["range", <DateInputRange key="range" />],
    ["unavailable", <DateInputUnavailable key="unavailable" />],
    ["states", <DateInputStates key="states" />],
    ["form", <DateInputForm key="form" />],
    ["controlled", <DateInputControlled key="controlled" />],
    ["rtl", <DateInputRtl key="rtl" />],
    [
      "beside-input",
      <div key="beside-input" className="flex flex-col items-start gap-3">
        <Input aria-label="Name" defaultValue="11/02/2026" className="w-40" />
        <DateInput aria-label="Date beside it" locale="en-US" defaultValue="2026-11-02" />
      </div>,
    ],
    ["seconds", <DateInput key="seconds" aria-label="Logged at" locale="en-GB" granularity="second" defaultValue="2026-11-02T21:05:09" />],
    ["hour", <DateInput key="hour" aria-label="Slot" locale="en-US" granularity="hour" defaultValue="2026-11-02T09:00" />],
    ["full-width", <DateInput key="full-width" aria-label="Stretched" locale="en-US" className="w-full" />],
    [
      "invalid",
      <Field key="invalid" invalid>
        <FieldLabel>Start date</FieldLabel>
        <DateInput locale="en-US" defaultValue="2026-11-02" />
        <FieldError match>Pick a later date.</FieldError>
      </Field>,
    ],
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
