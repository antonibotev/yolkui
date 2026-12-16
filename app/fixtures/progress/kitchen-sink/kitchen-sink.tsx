"use client"

import * as React from "react"

import ProgressBarOnly from "@/components/examples/progress-bar-only"
import ProgressDemo from "@/components/examples/progress-demo"
import ProgressFormat from "@/components/examples/progress-format"
import ProgressIndeterminate from "@/components/examples/progress-indeterminate"
import ProgressRtl from "@/components/examples/progress-rtl"
import ProgressTones from "@/components/examples/progress-tones"
import ProgressUpload from "@/components/examples/progress-upload"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"

const tones = ["neutral", "accent", "success", "info", "warning", "destructive"] as const

/** Every variant on one page: the docs examples and the props they leave out. */
export function ProgressKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <ProgressDemo key="demo" />],
    ["tones", <ProgressTones key="tones" />],
    ["upload", <ProgressUpload key="upload" />],
    ["indeterminate", <ProgressIndeterminate key="indeterminate" />],
    ["format", <ProgressFormat key="format" />],
    ["bar only", <ProgressBarOnly key="bar-only" />],
    ["rtl", <ProgressRtl key="rtl" />],
    [
      "every tone",
      <div key="every-tone" className="flex max-w-sm flex-col gap-4">
        {tones.map((tone) => (
          <Progress key={tone} value={60} tone={tone}>
            <ProgressLabel>{`Tone ${tone}`}</ProgressLabel>
            <ProgressValue />
          </Progress>
        ))}
      </div>,
    ],
    [
      "indeterminate rtl",
      <div key="indeterminate-rtl" dir="rtl" lang="ar" className="max-w-sm">
        <Progress value={null} aria-label="جارٍ التحضير" />
      </div>,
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
