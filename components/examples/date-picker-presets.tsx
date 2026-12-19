"use client"

import * as React from "react"

import { DateRangePicker, type DatePreset, type DateRange } from "@/components/ui/date-picker"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

const iso = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`

/** The periods a report is most often read by, counted back from today. */
function periods(): DatePreset<DateRange>[] {
  const today = new Date()
  const daysAgo = (days: number) => iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() - days))
  const monthStart = (back: number) => iso(new Date(today.getFullYear(), today.getMonth() - back, 1))
  const monthEnd = (back: number) => iso(new Date(today.getFullYear(), today.getMonth() - back + 1, 0))
  return [
    { label: "Today", value: [iso(today), iso(today)] },
    { label: "Last 7 days", value: [daysAgo(6), iso(today)] },
    { label: "Last 30 days", value: [daysAgo(29), iso(today)] },
    { label: "This month", value: [monthStart(0), iso(today)] },
    { label: "Last month", value: [monthStart(1), monthEnd(1)] },
  ]
}

/** A report's period: pick a ready-made one, or two days of your own. The cross empties the field. */
export default function DatePickerPresets() {
  const [presets] = React.useState(periods)
  const [period, setPeriod] = React.useState<DateRange>([null, null])
  return (
    <Field>
      <FieldLabel>Period</FieldLabel>
      <DateRangePicker value={period} onValueChange={setPeriod} presets={presets} clearable />
      <FieldDescription>{period[0] && period[1] ? `From ${period[0]} to ${period[1]}.` : "All time."}</FieldDescription>
    </Field>
  )
}
