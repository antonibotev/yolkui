import { ImageCropper, ImageCropperHandle, ImageCropperImage, ImageCropperSelection, ImageCropperViewport } from "@/components/ui/image-cropper"

/** Eight handles: the corners resize two sides at once, the edges one. A free crop has no ratio to keep. */
export default function ImageCropperHandles() {
  return (
    <ImageCropper aria-label="Screenshot" src="/cards/landscape.svg" className="max-w-md">
      <ImageCropperViewport>
        <ImageCropperImage alt="Green hills under a blue sky with a sun and a cloud" />
        <ImageCropperSelection>
          <ImageCropperHandle position="nw" />
          <ImageCropperHandle position="n" />
          <ImageCropperHandle position="ne" />
          <ImageCropperHandle position="e" />
          <ImageCropperHandle position="se" />
          <ImageCropperHandle position="s" />
          <ImageCropperHandle position="sw" />
          <ImageCropperHandle position="w" />
        </ImageCropperSelection>
      </ImageCropperViewport>
    </ImageCropper>
  )
}
