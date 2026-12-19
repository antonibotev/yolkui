import { ChevronDown } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item"

const people = [
  { name: "Ada Lovelace", email: "ada@example.com", photo: "/avatars/ada.svg" },
  { name: "Grace Hopper", email: "grace@example.com", photo: "/avatars/grace.svg" },
  { name: "Alan Kay", email: "alan@example.com", photo: "/avatars/alan.svg" },
]

/** An xs item lays out a menu row with two lines of text; the menu row keeps the padding and the highlight. */
export default function ItemDropdown() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        Assign to
        <ChevronDown />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64" align="start">
        {people.map((person) => (
          <DropdownMenuItem key={person.email} className="h-auto py-1.5">
            <Item size="xs" className="border-0">
              <ItemMedia>
                <Avatar size="sm" name={person.name} aria-hidden="true">
                  <AvatarImage src={person.photo} />
                  <AvatarFallback />
                </Avatar>
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{person.name}</ItemTitle>
                <ItemDescription>{person.email}</ItemDescription>
              </ItemContent>
            </Item>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
