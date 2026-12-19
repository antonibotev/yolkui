import { ButtonLink } from "@/components/ui/button"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"

/** delay and closeDelay on the trigger, in milliseconds: this card opens at once and stays half a second after the pointer leaves. */
export default function HoverCardDelay() {
  return (
    <HoverCard>
      <HoverCardTrigger delay={0} closeDelay={500} render={<ButtonLink variant="link" href="#" />}>
        Release notes
      </HoverCardTrigger>
      <HoverCardContent align="start">
        <div className="flex flex-col gap-1">
          <div className="text-label text-popover-foreground">Version 0.3</div>
          <p className="text-body-sm text-muted-foreground">Date Picker takes a range, Combobox shows chips, Toast stacks.</p>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}
