"use client"

import * as React from "react"

import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import { Slider, SliderLabel, SliderValue } from "@/components/ui/slider"

/** A slider sets a value, a progress bar shows it: the same row, track and fill. */
export default function SliderProgress() {
  const [value, setValue] = React.useState(30)
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Slider value={value} onValueChange={(next) => setValue(next as number)}>
        <SliderLabel>Simulated upload</SliderLabel>
        <SliderValue />
      </Slider>
      <Progress value={value}>
        <ProgressLabel>Uploading report.pdf</ProgressLabel>
        <ProgressValue />
      </Progress>
    </div>
  )
}
