import type { Recipe } from "../recipe"

/** How the default theme draws Scroll Area. What it does is in components/base/scroll-area.tsx. */
const recipe = {
  "yk-scroll-area-viewport": "rounded-[inherit]",
  "yk-scroll-area-scrollbar": "p-0.5",
  "yk-scroll-area-scrollbar-size": "data-[orientation=vertical]:w-2.5 data-[orientation=horizontal]:h-2.5",
  "yk-scroll-area-scrollbar-motion": "transition-opacity delay-300 duration-150",
  "yk-scroll-area-scrollbar-active": "data-hovering:delay-0 data-scrolling:opacity-100 data-scrolling:delay-0 data-scrolling:duration-0",
  "yk-scroll-area-scrollbar-focus": "peer-focus-visible:delay-0",
  "yk-scroll-area-thumb": "rounded-full bg-foreground/30 hover:bg-foreground/50 active:bg-foreground/50",
} satisfies Recipe

export default recipe
