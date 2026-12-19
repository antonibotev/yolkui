import { AspectRatio } from "@/components/ui/aspect-ratio"

/** ratio={9 / 16}: taller than wide, the shape of a phone screen. */
export default function AspectRatioPortrait() {
  return (
    <div className="w-full max-w-40">
      <AspectRatio ratio={9 / 16} className="overflow-hidden rounded-lg bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/cards/meetup.svg" alt="People at a design systems meetup" className="size-full object-cover" />
      </AspectRatio>
    </div>
  )
}
