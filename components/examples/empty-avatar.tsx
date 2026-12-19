import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

/** The default media holds anything; here the person the empty state is about. */
export default function EmptyAvatar() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia>
          <Avatar size="xl" name="Ada Lovelace">
            <AvatarImage src="/avatars/ada.svg" />
            <AvatarFallback />
          </Avatar>
        </EmptyMedia>
        <EmptyTitle render={<h3 />}>Ada is offline</EmptyTitle>
        <EmptyDescription>She was last here two hours ago. Leave a message and she gets it when she is back.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm">Leave a message</Button>
      </EmptyContent>
    </Empty>
  )
}
