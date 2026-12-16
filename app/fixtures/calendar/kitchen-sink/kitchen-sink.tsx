"use client"

import * as React from "react"

import CalendarCard from "@/components/examples/calendar-card"
import CalendarDatePicker from "@/components/examples/calendar-date-picker"
import CalendarDemo from "@/components/examples/calendar-demo"
import CalendarDisabled from "@/components/examples/calendar-disabled"
import CalendarDropdown from "@/components/examples/calendar-dropdown"
import CalendarOutsideDays from "@/components/examples/calendar-outside-days"
import CalendarRange from "@/components/examples/calendar-range"
import CalendarRtl from "@/components/examples/calendar-rtl"
import CalendarWeekNumbers from "@/components/examples/calendar-week-numbers"
import { Calendar } from "@/components/ui/calendar"

/** November 2026 with the 19th picked, the same on every day the tests run. */
function FixedMonth() {
  const [date, setDate] = React.useState<Date | undefined>(new Date(2026, 10, 19))
  return <Calendar mode="single" defaultMonth={new Date(2026, 10, 1)} selected={date} onSelect={setDate} />
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function CalendarKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <CalendarDemo key="demo" />],
    ["range", <CalendarRange key="range" />],
    ["disabled", <CalendarDisabled key="disabled" />],
    ["outside days", <CalendarOutsideDays key="outside" />],
    ["dropdown", <CalendarDropdown key="dropdown" />],
    ["week numbers", <CalendarWeekNumbers key="weeks" />],
    ["card", <CalendarCard key="card" />],
    ["date picker", <CalendarDatePicker key="date-picker" />],
    ["rtl", <CalendarRtl key="rtl" />],
    ["multiple", <Calendar key="multiple" mode="multiple" />],
    [
      "fixed month",
      <FixedMonth key="fixed" />,
    ],
    ["large cells", <Calendar key="large" mode="single" className="[--cell-size:--spacing(9)]" />],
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
