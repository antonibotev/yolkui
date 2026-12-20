"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { type Crop, cropImage, ImageCropper, ImageCropperHandle, ImageCropperImage, ImageCropperSelection, ImageCropperViewport } from "@/components/ui/image-cropper"

const src = "/cards/landscape.svg"

/** `cropImage` cuts the crop out of the picture in the browser and returns a file. Here the button shows the result under it; an app would upload it. */
export default function ImageCropperResult() {
  const [crop, setCrop] = React.useState<Crop>({ x: 480, y: 40, width: 260, height: 260 })
  const [result, setResult] = React.useState<string | null>(null)
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <ImageCropper aria-label="Profile photo" src={src} aspectRatio={1} crop={crop} onCropChange={setCrop}>
        <ImageCropperViewport>
          <ImageCropperImage alt="Green hills under a blue sky with a sun and a cloud" />
          <ImageCropperSelection>
            <ImageCropperHandle position="nw" />
            <ImageCropperHandle position="ne" />
            <ImageCropperHandle position="sw" />
            <ImageCropperHandle position="se" />
          </ImageCropperSelection>
        </ImageCropperViewport>
      </ImageCropper>
      <Button
        onClick={async () => {
          const file = await cropImage(src, crop)
          setResult((previous) => {
            if (previous) URL.revokeObjectURL(previous)
            return URL.createObjectURL(file)
          })
        }}
      >
        Crop
      </Button>
      {result ? (
        // eslint-disable-next-line @next/next/no-img-element -- a file made in the browser, not one the framework can size
        <img src={result} alt="The cropped part of the photo" className="size-24 rounded-lg ring-1 ring-hairline" />
      ) : null}
    </div>
  )
}
