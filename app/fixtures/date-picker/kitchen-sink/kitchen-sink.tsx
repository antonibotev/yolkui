"use client"

import * as React from "react"

import DatePickerControlled from "@/components/examples/date-picker-controlled"
import DatePickerDateRange from "@/components/examples/date-picker-date-range"
import DatePickerDateRangeForm from "@/components/examples/date-picker-date-range-form"
import DatePickerDemo from "@/components/examples/date-picker-demo"
import DatePickerDropdown from "@/components/examples/date-picker-dropdown"
import DatePickerPresets from "@/components/examples/date-picker-presets"
import DatePickerForm from "@/components/examples/date-picker-form"
import DatePickerRange from "@/components/examples/date-picker-range"
import DatePickerRtl from "@/components/examples/date-picker-rtl"
import DatePickerSizes from "@/components/examples/date-picker-sizes"
import DatePickerStates from "@/components/examples/date-picker-states"
import DatePickerTime from "@/components/examples/date-picker-time"
import { DateInput } from "@/components/ui/date-input"
import { DatePicker, DateRangePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"

/** Every variant on one page: the docs examples and the props they leave out. */
export function DatePickerKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <DatePickerDemo key="demo" />],
    ["stays-open", <DatePicker key="stays-open" aria-label="Several tries" locale="en-US" defaultValue="2026-11-02" closeOnSelect={false} />],
    ["sizes", <DatePickerSizes key="sizes" />],
    ["range", <DatePickerRange key="range" />],
    ["dropdown", <DatePickerDropdown key="dropdown" />],
    ["time", <DatePickerTime key="time" />],
    ["controlled", <DatePickerControlled key="controlled" />],
    ["form", <DatePickerForm key="form" />],
    ["states", <DatePickerStates key="states" />],
    ["rtl", <DatePickerRtl key="rtl" />],
    [
      "beside-fields",
      <div key="beside-fields" className="flex flex-col items-start gap-3">
        <Input aria-label="Name" defaultValue="Ada" className="w-40" />
        <DateInput aria-label="Date alone" locale="en-US" defaultValue="2026-11-02" />
        <DatePicker aria-label="Date with a calendar" locale="en-US" defaultValue="2026-11-02" />
      </div>,
    ],
    ["full-width", <DatePicker key="full-width" aria-label="Stretched" locale="en-US" className="w-full" />],
    ["date-range", <DatePickerDateRange key="date-range" />],
    ["date-range-form", <DatePickerDateRangeForm key="date-range-form" />],
    [
      "date-range-sizes",
      <div key="date-range-sizes" className="flex flex-col items-start gap-3">
        <DateRangePicker aria-label="Extra small" locale="en-US" size="xs" defaultValue={["2026-11-02", "2026-11-09"]} />
        <DateRangePicker aria-label="Small" locale="en-US" size="sm" defaultValue={["2026-11-02", "2026-11-09"]} />
        <DateRangePicker aria-label="Default" locale="en-US" />
        <DateRangePicker aria-label="Large" locale="en-US" size="lg" shape="pill" defaultValue={["2026-11-02", "2026-11-09"]} />
        <DateRangePicker aria-label="Read-only" locale="en-US" readOnly defaultValue={["2026-11-02", "2026-11-09"]} />
        <DateRangePicker aria-label="Disabled" locale="en-US" disabled defaultValue={["2026-11-02", "2026-11-09"]} />
      </div>,
    ],
    ["presets", <DatePickerPresets key="presets" />],
    [
      "clearable",
      <div key="clearable" className="flex flex-col items-start gap-3">
        <DatePicker aria-label="Due" locale="en-US" clearable defaultValue="2026-11-02" presets={[{ label: "Start of month", value: "2026-11-01" }, { label: "End of month", value: "2026-11-30" }]} />
        <DatePicker aria-label="Due, empty" locale="en-US" clearable />
        <DateRangePicker aria-label="Stay" locale="en-US" clearable defaultValue={["2026-11-02", "2026-11-09"]} />
        <DateRangePicker aria-label="Stay, empty" locale="en-US" clearable />
        <DateRangePicker
          aria-label="Fixed periods"
          locale="en-US"
          defaultValue={["2026-11-02", "2026-11-08"]}
          max="2026-11-30"
          presets={[
            { label: "First week", value: ["2026-11-02", "2026-11-08"] },
            { label: "Second week", value: ["2026-11-09", "2026-11-15"] },
            { label: "December", value: ["2026-12-01", "2026-12-31"] },
          ]}
        />
      </div>,
    ],
    ["date-range-rtl", <DateRangePicker key="date-range-rtl" aria-label="الإقامة" locale="ar" defaultValue={["2026-11-02", "2026-11-09"]} />],
    ["date-range-one-month", <DateRangePicker key="date-range-one-month" aria-label="One month" locale="en-US" calendar={{ numberOfMonths: 1 }} closeOnSelect={false} />],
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
