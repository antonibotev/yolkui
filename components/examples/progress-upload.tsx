"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"

/** A pretend upload: the page moves the value, and turns the bar green at the end. */
export default function ProgressUpload() {
  const [value, setValue] = React.useState(0)
  const [started, setStarted] = React.useState(false)
  const done = value === 100
  const uploading = started && !done

  React.useEffect(() => {
    if (!uploading) return
    const timer = setInterval(() => setValue((current) => Math.min(100, current + 7)), 300)
    return () => clearInterval(timer)
  }, [uploading])

  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-4">
      <Progress value={value} tone={done ? "success" : "neutral"}>
        <ProgressLabel>{done ? "photos.zip uploaded" : uploading ? "Uploading photos.zip" : "photos.zip"}</ProgressLabel>
        <ProgressValue />
      </Progress>
      <Button
        size="sm"
        variant="outline"
        disabled={uploading}
        onClick={() => {
          setValue(0)
          setStarted(true)
        }}
      >
        {done ? "Upload again" : "Upload"}
      </Button>
    </div>
  )
}
