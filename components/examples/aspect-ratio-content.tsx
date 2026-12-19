import { Badge } from "@/components/ui/badge"
import { AspectRatio } from "@/components/ui/aspect-ratio"

/**
 * Anything can hold the shape, not only a picture: here the place of a video that
 * has not loaded, with a badge placed on top of it.
 */
export default function AspectRatioContent() {
  return (
    <div className="w-full max-w-sm">
      <AspectRatio ratio={16 / 9} className="flex items-center justify-center rounded-lg border border-dashed bg-muted font-sans text-label text-muted-foreground">
        Video preview
        <Badge emphasis="solid" className="absolute end-2 top-2">
          Live
        </Badge>
      </AspectRatio>
    </div>
  )
}
