import { CalendarDays } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ButtonLink } from "@/components/ui/button"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"

/** A name that links to a profile; resting on it shows who is behind the name. */
export default function HoverCardDemo() {
  return (
    <HoverCard>
      <HoverCardTrigger render={<ButtonLink variant="link" href="#" />}>@ada</HoverCardTrigger>
      <HoverCardContent className="w-72">
        <div className="flex gap-3">
          <Avatar size="lg" name="Ada Lovelace" aria-hidden="true">
            <AvatarImage src="/avatars/ada.svg" />
            <AvatarFallback />
          </Avatar>
          <div className="flex min-w-0 flex-col gap-1">
            <div className="text-label text-popover-foreground">Ada Lovelace</div>
            <p className="text-body-sm text-muted-foreground">Writes about the analytical engine and what it could compute.</p>
            <div className="mt-1 flex items-center gap-1.5 text-caption text-muted-foreground">
              <CalendarDays aria-hidden="true" className="size-3.5 [stroke-width:2.571]" />
              Joined in December 2021
            </div>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}
