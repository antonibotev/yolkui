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
        "inline-flex yk-kbd select-none",
        plain ? "yk-kbd-plain" : "yk-kbd-surface",
        // An icon for a key (an arrow, a return sign) is 12px with a 1.5px line.
        "yk-kbd-icon [&_svg]:shrink-0",
        plain ? "yk-kbd-plain-in-context" : "yk-kbd-in-context",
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
  return <kbd data-slot="kbd-group" className={cn("inline-flex items-center yk-kbd-group", className)} {...props} />
}

export { Kbd, KbdGroup }
