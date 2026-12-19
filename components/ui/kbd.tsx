import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * A key on the keyboard, as a small cap: `<Kbd>Esc</Kbd>`. The fill and the edge
 * are the text colour at low strength, so the cap holds on the page, a card or a
 * muted surface. Key names are words, so the font is the page's, not mono.
 *
 * A screen reader reads the text as it is. For a symbol (⌘, ⇧, ↵) add the word:
 * `<Kbd><span aria-hidden="true">⌘</span><span className="sr-only">Command</span></Kbd>`.
 */
function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "inline-flex h-5 w-fit min-w-5 items-center justify-center gap-1 rounded-sm px-1 select-none",
        "font-sans text-caption tracking-wider text-muted-foreground",
        "bg-foreground/5 inset-ring inset-ring-foreground/6 dark:bg-foreground/7 dark:inset-ring-foreground/8",
        // An icon for a key (an arrow, a return sign) is 12px with a 1.5px line.
        "[&_svg:not([class*='size-'])]:size-3 [&_svg:not([class*='size-'])]:[stroke-width:3] [&_svg]:shrink-0",
        // On a Tooltip's dark fill the cap takes the tooltip's text colour.
        "in-data-[slot=tooltip-content]:bg-background/15 in-data-[slot=tooltip-content]:text-background in-data-[slot=tooltip-content]:inset-ring-background/10",
        // In a Button the cap is an outline in the label's colour: a fill would
        // lower the label's contrast on a coloured button.
        "in-data-[slot=button]:bg-transparent in-data-[slot=button]:text-current in-data-[slot=button]:inset-ring-current/30",
        // Forced colors drops the fill and the ring, so a border keeps the cap.
        "forced-colors:border forced-colors:border-[CanvasText]",
        className,
      )}
      {...props}
    />
  )
}

/**
 * Keys pressed together or one after another: `<KbdGroup><Kbd>Ctrl</Kbd><Kbd>K</Kbd></KbdGroup>`.
 * A kbd around kbds, which is how HTML writes a key combination.
 */
function KbdGroup({ className, ...props }: React.ComponentProps<"kbd">) {
  return <kbd data-slot="kbd-group" className={cn("inline-flex items-center gap-1 font-sans text-caption text-muted-foreground", className)} {...props} />
}

export { Kbd, KbdGroup }
