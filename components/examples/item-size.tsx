import { Inbox } from "lucide-react"

import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item"

const sizes = [
  { size: "default", title: "Default", text: "16 of padding around the content." },
  { size: "sm", title: "Small", text: "12 above and below, for a denser list." },
  { size: "xs", title: "Extra small", text: "8 above and below and 12px text, for a menu or a sidebar." },
] as const

export default function ItemSize() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      {sizes.map(({ size, title, text }) => (
        <Item key={size} variant="outline" size={size}>
          <ItemMedia variant="icon">
            <Inbox />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{title}</ItemTitle>
            <ItemDescription>{text}</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </div>
  )
}
