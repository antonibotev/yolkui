import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item"

const events = [
  { title: "Design systems meetup", place: "San Francisco", date: "November 14" },
  { title: "Frontend summit", place: "Berlin", date: "December 2" },
  { title: "Accessibility day", place: "Toronto", date: "January 20" },
]

/** A square thumbnail: object-cover crops the picture to fill it. Each row is a link. */
export default function ItemImage() {
  return (
    <ItemGroup className="max-w-md">
      {events.map((event) => (
        <Item key={event.title} render={<a href="#" />}>
          <ItemMedia variant="image">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/cards/meetup.svg" alt="" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{event.title}</ItemTitle>
            <ItemDescription>{event.place}</ItemDescription>
          </ItemContent>
          <ItemContent>
            <ItemDescription>{event.date}</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  )
}
