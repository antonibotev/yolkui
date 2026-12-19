import * as React from "react"
import { Plus } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemSeparator, ItemTitle } from "@/components/ui/item"

const people = [
  { name: "Ada Lovelace", email: "ada@example.com", photo: "/avatars/ada.svg" },
  { name: "Grace Hopper", email: "grace@example.com", photo: "/avatars/grace.svg" },
  { name: "Alan Kay", email: "alan@example.com", photo: "/avatars/alan.svg" },
]

/** ItemGroup is a list and each row an item of it; the lines between rows only decorate. */
export default function ItemGroupExample() {
  return (
    <ItemGroup aria-label="People you can invite" className="max-w-md">
      {people.map((person, index) => (
        <React.Fragment key={person.email}>
          {index > 0 && <ItemSeparator />}
          <Item>
            <ItemMedia>
              <Avatar name={person.name} aria-hidden="true">
                <AvatarImage src={person.photo} />
                <AvatarFallback />
              </Avatar>
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{person.name}</ItemTitle>
              <ItemDescription>{person.email}</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button variant="ghost" size="icon-sm" shape="pill" aria-label={`Invite ${person.name}`}>
                <Plus />
              </Button>
            </ItemActions>
          </Item>
        </React.Fragment>
      ))}
    </ItemGroup>
  )
}
