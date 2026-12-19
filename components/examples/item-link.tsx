import { ChevronRight, ExternalLink } from "lucide-react"

import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item"

/** render makes the whole row one link: one Tab stop, and the row's text is the link's name. */
export default function ItemLink() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Item render={<a href="#" />}>
        <ItemContent>
          <ItemTitle>Visit the documentation</ItemTitle>
          <ItemDescription>Learn how to install and use each component.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground [stroke-width:2.25]" />
        </ItemActions>
      </Item>
      <Item variant="outline" render={<a href="https://base-ui.com" target="_blank" rel="noopener noreferrer" />}>
        <ItemContent>
          <ItemTitle>
            Base UI <span className="sr-only">(opens in a new tab)</span>
          </ItemTitle>
          <ItemDescription>The primitives under every component.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <ExternalLink aria-hidden="true" className="size-4 text-muted-foreground [stroke-width:2.25]" />
        </ItemActions>
      </Item>
    </div>
  )
}
