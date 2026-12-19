import { Plus } from "lucide-react"

import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

/** The pictures here only decorate (nobody is on the team yet), so a screen reader skips them. */
export default function EmptyAvatarGroup() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia aria-hidden="true">
          <AvatarGroup aria-label="Example teammates">
            <Avatar size="lg" name="Ada Lovelace">
              <AvatarImage src="/avatars/ada.svg" />
              <AvatarFallback />
            </Avatar>
            <Avatar size="lg" name="Grace Hopper">
              <AvatarImage src="/avatars/grace.svg" />
              <AvatarFallback />
            </Avatar>
            <Avatar size="lg" name="Alan Kay">
              <AvatarImage src="/avatars/alan.svg" />
              <AvatarFallback />
            </Avatar>
          </AvatarGroup>
        </EmptyMedia>
        <EmptyTitle render={<h3 />}>No team members</EmptyTitle>
        <EmptyDescription>Invite your team to work on this project together.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm">
          <Plus />
          Invite members
        </Button>
      </EmptyContent>
    </Empty>
  )
}
