import { Plus } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item"

/** The name is in the title, so a screen reader skips the avatar. */
export default function ItemAvatar() {
  return (
    <Item variant="outline" className="w-full max-w-md">
      <ItemMedia>
        <Avatar size="lg" name="Ada Lovelace" aria-hidden="true">
          <AvatarImage src="/avatars/ada.svg" />
          <AvatarFallback />
        </Avatar>
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Ada Lovelace</ItemTitle>
        <ItemDescription>Last seen five months ago</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button variant="outline" size="icon-sm" shape="pill" aria-label="Invite Ada Lovelace">
          <Plus />
        </Button>
      </ItemActions>
    </Item>
  )
}
