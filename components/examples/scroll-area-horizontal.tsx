import { AspectRatio } from "@/components/ui/aspect-ratio"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"

const talks = [
  { title: "Opening talk", speaker: "Ada Lovelace" },
  { title: "Tokens that last", speaker: "Grace Hopper" },
  { title: "Focus, traced", speaker: "Margaret Hamilton" },
  { title: "Small components", speaker: "Alan Kay" },
  { title: "Closing panel", speaker: "The team" },
]

/** A row wider than its box: the content is as wide as it needs (w-max) and a horizontal ScrollBar follows it. */
export default function ScrollAreaHorizontal() {
  return (
    <ScrollArea aria-label="Talks" className="w-full max-w-md rounded-lg border">
      <ul className="flex w-max gap-4 p-4">
        {talks.map((talk) => (
          <li key={talk.title} className="w-40 shrink-0 font-sans">
            <AspectRatio ratio={4 / 3} className="overflow-hidden rounded-md bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/cards/meetup.svg" alt="" className="size-full object-cover" />
            </AspectRatio>
            <div className="mt-2 text-label text-foreground">{talk.title}</div>
            <div className="text-caption text-muted-foreground">{talk.speaker}</div>
          </li>
        ))}
      </ul>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  )
}
