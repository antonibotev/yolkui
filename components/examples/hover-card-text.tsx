import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"

const link =
  "rounded-xs font-medium text-foreground underline underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"

/** A link inside a sentence. The trigger has no look of its own, so it takes the classes of the links around it. */
export default function HoverCardText() {
  return (
    <p className="max-w-sm font-sans text-body-sm text-muted-foreground">
      Every component is built on{" "}
      <HoverCard>
        <HoverCardTrigger href="https://base-ui.com" className={link}>
          Base UI
        </HoverCardTrigger>
        <HoverCardContent>
          <div className="flex flex-col gap-1">
            <div className="text-label text-popover-foreground">Base UI</div>
            <p className="text-body-sm text-muted-foreground">Unstyled React components for accessible design systems, from the makers of Radix and MUI.</p>
          </div>
        </HoverCardContent>
      </HoverCard>
      , which handles focus and the keyboard.
    </p>
  )
}
