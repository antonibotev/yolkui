import { AspectRatio } from "@/components/ui/aspect-ratio"

/** ratio={1}, the default: object-cover crops the picture to a square from its centre. */
export default function AspectRatioSquare() {
  return (
    <div className="w-full max-w-48">
      <AspectRatio ratio={1} className="overflow-hidden rounded-lg bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/cards/meetup.svg" alt="People at a design systems meetup" className="size-full object-cover" />
      </AspectRatio>
    </div>
  )
}
