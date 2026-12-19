"use client"

import { Meter, MeterLabel, MeterValue } from "@/components/ui/meter"

/** max sets the range, and a function child writes the value in your own words. The same words reach a screen reader. */
export default function MeterFormat() {
  return (
    <Meter value={18.4} max={50} getAriaValueText={(_, value) => `${value} of 50 GB`} className="max-w-sm">
      <MeterLabel>Storage</MeterLabel>
      <MeterValue>{(_, value) => `${value} of 50 GB`}</MeterValue>
    </Meter>
  )
}
