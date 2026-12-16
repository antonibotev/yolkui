"use client"

import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"

/** max sets the range, and a function child writes the value in your own words. */
export default function ProgressFormat() {
  return (
    <Progress value={12} max={40} getAriaValueText={(_, value) => `${value} of 40 MB`} className="max-w-sm">
      <ProgressLabel>Downloading backup.zip</ProgressLabel>
      <ProgressValue>{(_, value) => `${value} of 40 MB`}</ProgressValue>
    </Progress>
  )
}
