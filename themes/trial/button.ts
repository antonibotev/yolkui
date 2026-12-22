import type { Recipe } from "../recipe"

/** Square buttons in capitals. A name left out keeps the default's classes. */
const recipe = {
  "yk-button": [
    "font-mono text-label tracking-wider whitespace-nowrap uppercase",
    "transition-[color,background-color,border-color,text-decoration-color,fill,stroke] duration-150",
    "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] [&_svg]:shrink-0 [&_svg]:pointer-events-none",
  ],
  "yk-button-size-default": "h-11 gap-2 px-6 has-[>svg:first-child]:ps-4 has-[>svg:last-child,>svg+[data-slot=spinner-overlay]:last-child]:pe-4",
  "yk-button-shape-default": "rounded-none",
  "yk-button-shape-default-size-xs": "rounded-none",
} satisfies Recipe

export default recipe
