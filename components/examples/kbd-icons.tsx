import { ArrowDown, ArrowUp, CornerDownLeft } from "lucide-react"

import { Kbd, KbdGroup } from "@/components/ui/kbd"

/** An icon in a cap is a picture of the key, so the word for it sits beside it for a screen reader. */
export default function KbdIcons() {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 font-sans text-caption text-muted-foreground">
      <span className="flex items-center gap-2">
        <KbdGroup>
          <Kbd>
            <ArrowUp aria-hidden="true" />
            <span className="sr-only">Up</span>
          </Kbd>
          <Kbd>
            <ArrowDown aria-hidden="true" />
            <span className="sr-only">Down</span>
          </Kbd>
        </KbdGroup>
        Move
      </span>
      <span className="flex items-center gap-2">
        <Kbd>
          <CornerDownLeft aria-hidden="true" />
          <span className="sr-only">Enter</span>
        </Kbd>
        Open
      </span>
      <span className="flex items-center gap-2">
        <Kbd>Esc</Kbd>
        Close
      </span>
    </div>
  )
}
