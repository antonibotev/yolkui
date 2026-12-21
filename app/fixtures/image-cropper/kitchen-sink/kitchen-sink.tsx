"use client"

import * as React from "react"

import ImageCropperAspectRatio from "@/components/examples/image-cropper-aspect-ratio"
import ImageCropperDemo from "@/components/examples/image-cropper-demo"
import ImageCropperDisabled from "@/components/examples/image-cropper-disabled"
import ImageCropperHandles from "@/components/examples/image-cropper-handles"
import ImageCropperResult from "@/components/examples/image-cropper-result"
import ImageCropperRtl from "@/components/examples/image-cropper-rtl"

/** Every variant on one page: the docs examples and the props they leave out. */
export function ImageCropperKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["aspect ratio", <ImageCropperAspectRatio key="image-cropper-aspect-ratio" />],
    ["demo", <ImageCropperDemo key="image-cropper-demo" />],
    ["disabled", <ImageCropperDisabled key="image-cropper-disabled" />],
    ["handles", <ImageCropperHandles key="image-cropper-handles" />],
    ["result", <ImageCropperResult key="image-cropper-result" />],
    ["rtl", <ImageCropperRtl key="image-cropper-rtl" />],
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
