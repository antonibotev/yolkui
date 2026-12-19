import { ButtonLink } from "@/components/ui/button"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"

const sides = ["top", "right", "bottom", "left"] as const

/** side picks the edge of the link the card opens on; it flips when there is no room there. */
export default function HoverCardSides() {
  return (
    <div className="flex flex-wrap gap-3">
      {sides.map((side) => (
        <HoverCard key={side}>
          <HoverCardTrigger delay={100} closeDelay={100} render={<ButtonLink variant="outline" size="sm" href="#" className="capitalize" />}>
            {side}
          </HoverCardTrigger>
          <HoverCardContent side={side} className="w-48">
            <p className="text-body-sm text-popover-foreground">This card opens on the {side}.</p>
          </HoverCardContent>
        </HoverCard>
      ))}
    </div>
  )
}
