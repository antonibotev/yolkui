import * as React from "react"
import { describe, expect, it } from "vitest"

import ProgressDemo from "@/components/examples/progress-demo"
import ProgressFormat from "@/components/examples/progress-format"
import ProgressIndeterminate from "@/components/examples/progress-indeterminate"
import { readThrough } from "./screen-reader"

const items = (lines: string[]) => lines.filter((line) => line !== "status")

// "x" is Base UI's own visually hidden presentation span inside every bar; a real
// reader does not read a progress bar's children.

describe("Progress, what a screen reader says", () => {
  it("says the bar by its label with the value as a percentage", async () => {
    expect(items(await readThrough(<ProgressDemo />))).toMatchInlineSnapshot(`
      [
        "progressbar, Upload progress, max value 100, min value 0, current value 56%",
        "Upload progress",
        "x",
        "end of progressbar, Upload progress, max value 100, min value 0, current value 56%",
      ]
    `)
  })

  it("says the value in the page's own words when it writes them", async () => {
    expect(items(await readThrough(<ProgressFormat />))).toMatchInlineSnapshot(`
      [
        "progressbar, Downloading backup.zip, max value 40, min value 0, current value 12 of 40 MB",
        "Downloading backup.zip",
        "x",
        "end of progressbar, Downloading backup.zip, max value 40, min value 0, current value 12 of 40 MB",
      ]
    `)
  })

  it("says an indeterminate bar has no value yet", async () => {
    expect(items(await readThrough(<ProgressIndeterminate />))).toMatchInlineSnapshot(`
      [
        "progressbar, Preparing your export…, max value 100, min value 0, current value indeterminate progress",
        "Preparing your export…",
        "x",
        "end of progressbar, Preparing your export…, max value 100, min value 0, current value indeterminate progress",
      ]
    `)
  })
})
