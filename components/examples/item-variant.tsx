import { Button } from "@/components/ui/button"
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item"

const variants = [
  { variant: "default", title: "Default", text: "No edge and no fill: a row in a list or a card." },
  { variant: "outline", title: "Outline", text: "A 1px border: a row that stands alone." },
  { variant: "muted", title: "Muted", text: "A faint fill: a row that matters less." },
] as const

export default function ItemVariant() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      {variants.map(({ variant, title, text }) => (
        <Item key={variant} variant={variant}>
          <ItemContent>
            <ItemTitle>{title}</ItemTitle>
            <ItemDescription>{text}</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="outline" size="sm" aria-label={`Open the ${variant} item`}>
              Open
            </Button>
          </ItemActions>
        </Item>
      ))}
    </div>
  )
}
