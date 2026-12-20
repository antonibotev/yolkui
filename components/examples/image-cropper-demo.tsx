"use client"

import * as React from "react"

import { type Crop, ImageCropper, ImageCropperGrid, ImageCropperHandle, ImageCropperImage, ImageCropperSelection, ImageCropperViewport } from "@/components/ui/image-cropper"

/** Drag the selection to move it and a corner to resize it, or focus it and use the arrow keys: Shift moves further, Alt resizes. The line under the picture says the crop in the image's own pixels. */
export default function ImageCropperDemo() {
  const [crop, setCrop] = React.useState<Crop>({ x: 160, y: 100, width: 480, height: 300 })
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <ImageCropper aria-label="Cover photo" src="/cards/landscape.svg" crop={crop} onCropChange={setCrop}>
        <ImageCropperViewport>
          <ImageCropperImage alt="Green hills under a blue sky with a sun and a cloud" />
          <ImageCropperSelection>
            <ImageCropperGrid />
            <ImageCropperHandle position="nw" />
            <ImageCropperHandle position="ne" />
            <ImageCropperHandle position="sw" />
            <ImageCropperHandle position="se" />
          </ImageCropperSelection>
        </ImageCropperViewport>
      </ImageCropper>
      <p aria-live="polite" className="text-body-sm text-muted-foreground">
        {crop.width} × {crop.height} pixels, from {crop.x}, {crop.y}
      </p>
    </div>
  )
}
