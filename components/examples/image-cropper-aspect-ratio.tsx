"use client"

import * as React from "react"

import { ImageCropper, ImageCropperHandle, ImageCropperImage, ImageCropperSelection, ImageCropperViewport } from "@/components/ui/image-cropper"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"

const ratios = { free: undefined, square: 1, wide: 16 / 9 } as const

/** `aspectRatio` keeps the crop's shape while a handle moves. Changing it refits the crop about its middle. */
export default function ImageCropperAspectRatio() {
  const [ratio, setRatio] = React.useState<keyof typeof ratios>("square")
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <SegmentedControl aria-label="Shape" value={ratio} onValueChange={(next) => setRatio(next as keyof typeof ratios)}>
        <SegmentedControlItem value="free">Free</SegmentedControlItem>
        <SegmentedControlItem value="square">Square</SegmentedControlItem>
        <SegmentedControlItem value="wide">Wide</SegmentedControlItem>
      </SegmentedControl>
      <ImageCropper aria-label="Photo" src="/cards/landscape.svg" aspectRatio={ratios[ratio]}>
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
    </div>
  )
}
