import { ImageCropper, ImageCropperHandle, ImageCropperImage, ImageCropperSelection, ImageCropperViewport } from "@/components/ui/image-cropper"

/** A disabled cropper shows the crop and does not let it change. The selection still takes focus, and the line under it says why. */
export default function ImageCropperDisabled() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <ImageCropper aria-label="Cover photo" aria-describedby="image-cropper-disabled-note" src="/cards/landscape.svg" disabled defaultCrop={{ x: 100, y: 60, width: 500, height: 280 }}>
        <ImageCropperViewport>
          <ImageCropperImage alt="Green hills under a blue sky with a sun and a cloud" />
          <ImageCropperSelection>
            <ImageCropperHandle position="nw" />
            <ImageCropperHandle position="se" />
          </ImageCropperSelection>
        </ImageCropperViewport>
      </ImageCropper>
      <p id="image-cropper-disabled-note" className="text-caption text-muted-foreground">
        The cover is locked while the page is in review.
      </p>
    </div>
  )
}
