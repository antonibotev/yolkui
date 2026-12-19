import { AspectRatio } from "@/components/ui/aspect-ratio"

const photos = ["Opening talk", "Workshop", "Panel"]

/** Three columns of any width, every cell 4:3: the row keeps one height on a phone and on a wide screen. */
export default function AspectRatioGrid() {
  return (
    <ul className="grid w-full max-w-lg grid-cols-3 gap-3">
      {photos.map((photo) => (
        <li key={photo}>
          <AspectRatio ratio={4 / 3} className="overflow-hidden rounded-lg bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/cards/meetup.svg" alt={photo} className="size-full object-cover" />
          </AspectRatio>
        </li>
      ))}
    </ul>
  )
}
