"use client"

import { ImageCropper, ImageCropperHandle, ImageCropperImage, ImageCropperSelection, ImageCropperViewport } from "@/components/ui/image-cropper"

/** Right to left changes nothing in the picture: its left stays left, and ArrowLeft moves the crop left. The names are Arabic (lang="ar"), as in a real RTL app. */
export default function ImageCropperRtl() {
  return (
    <div dir="rtl" lang="ar" className="w-full max-w-md">
      {/* "Cover photo" · "Green hills under a blue sky" · "Crop" · "… by … pixels, … from the left and … from the top" */}
      <ImageCropper aria-label="صورة الغلاف" src="/cards/landscape.svg">
        <ImageCropperViewport>
          <ImageCropperImage alt="تلال خضراء تحت سماء زرقاء" />
          <ImageCropperSelection aria-label="القص" getValueText={(crop) => `${crop.width} في ${crop.height} بكسل، ${crop.x} من اليسار و ${crop.y} من الأعلى`}>
            <ImageCropperHandle position="nw" />
            <ImageCropperHandle position="se" />
          </ImageCropperSelection>
        </ImageCropperViewport>
      </ImageCropper>
    </div>
  )
}
