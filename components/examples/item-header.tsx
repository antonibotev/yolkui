import { AspectRatio } from "@/components/ui/aspect-ratio"
import { Item, ItemContent, ItemDescription, ItemGroup, ItemHeader, ItemTitle } from "@/components/ui/item"

const plans = [
  { name: "Starter", text: "One project, for trying things out." },
  { name: "Team", text: "Shared projects and roles." },
  { name: "Business", text: "Single sign-on and audit logs." },
]

/** ItemHeader takes the full width above the content: here a picture, so each item reads as a small card. */
export default function ItemHeaderExample() {
  return (
    <ItemGroup className="grid max-w-xl grid-cols-1 gap-4 sm:grid-cols-3">
      {plans.map((plan) => (
        <Item key={plan.name} variant="outline" className="items-start">
          <ItemHeader>
            <AspectRatio ratio={16 / 9} className="w-full overflow-hidden rounded-md bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/cards/meetup.svg" alt="" className="size-full object-cover" />
            </AspectRatio>
          </ItemHeader>
          <ItemContent>
            <ItemTitle>{plan.name}</ItemTitle>
            <ItemDescription>{plan.text}</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  )
}
