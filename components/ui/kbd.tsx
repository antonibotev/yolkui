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
function Kbd({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"kbd"> & {
  /**
   * default: a cap with a fill and an edge. plain: the key as muted text, with no
   * fill, edge or padding, for a row whose background changes under the pointer.
   * In a Button the default is plain by itself.
   */
  variant?: "default" | "plain"
}) {
  const plain = variant === "plain"
  return (
    <kbd
      data-slot="kbd"
      data-variant={variant}
      className={cn(
        "inline-flex h-5 w-fit items-center justify-center gap-1 select-none",
        plain ? "font-sans text-caption font-normal tracking-wider text-muted-foreground" : [
          "min-w-5 rounded-sm px-1",
          "font-sans text-caption tracking-wider text-muted-foreground",
          "bg-foreground/5 inset-ring inset-ring-foreground/6 dark:bg-foreground/7 dark:inset-ring-foreground/8",
        ],
        // An icon for a key (an arrow, a return sign) is 12px with a 1.5px line.
        "[&_svg:not([class*='size-'])]:size-3 [&_svg:not([class*='size-'])]:[stroke-width:3] [&_svg]:shrink-0",
        plain ? "in-data-[slot=tooltip-content]:text-background in-data-[slot=button]:text-current" : [
          // On a Tooltip's dark fill the cap takes the tooltip's text colour.
          "in-data-[slot=tooltip-content]:bg-background/15 in-data-[slot=tooltip-content]:text-background in-data-[slot=tooltip-content]:inset-ring-background/10",
          // Said again for dark: the cap's own dark fill would win over the line above.
          "dark:in-data-[slot=tooltip-content]:bg-background/15 dark:in-data-[slot=tooltip-content]:inset-ring-background/10",
          // A Button changes its fill under the pointer, so there the key is plain text in the
          // label's colour: no fill, edge or padding.
          "in-data-[slot=button]:min-w-0 in-data-[slot=button]:bg-transparent in-data-[slot=button]:px-0 in-data-[slot=button]:text-current in-data-[slot=button]:inset-ring-0",
          "dark:in-data-[slot=button]:bg-transparent",
        ],
        // Forced colors drops the fill and the ring, so a border keeps the cap.
        !plain && "forced-colors:border forced-colors:border-[CanvasText] forced-colors:in-data-[slot=button]:border-0",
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
