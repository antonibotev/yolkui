import * as React from "react"
import { describe, expect, it } from "vitest"

import ImageCropperDemo from "@/components/examples/image-cropper-demo"
import ImageCropperDisabled from "@/components/examples/image-cropper-disabled"
import { readThrough } from "./screen-reader"

describe("Image Cropper, what a screen reader says", () => {
  it("says the cropper as busy with only its picture until the picture has loaded", async () => {
    expect(await readThrough(<ImageCropperDemo />)).toMatchInlineSnapshot(`
      [
        "group, Cover photo, busy",
        "image, Green hills under a blue sky with a sun and a cloud",
        "end of group, Cover photo, busy",
        "paragraph",
        "480",
        "×",
        "300",
        "pixels, from",
        "160",
        ",",
        "100",
        "end of paragraph",
      ]
    `)
  })

  it("says a disabled cropper as disabled, with its reason", async () => {
    expect(await readThrough(<ImageCropperDisabled />)).toMatchInlineSnapshot(`
      [
        "group, Cover photo, The cover is locked while the page is in review., busy, disabled",
        "image, Green hills under a blue sky with a sun and a cloud",
        "end of group, Cover photo, The cover is locked while the page is in review., busy, disabled",
        "paragraph",
        "The cover is locked while the page is in review.",
        "end of paragraph",
      ]
    `)
  })
})
