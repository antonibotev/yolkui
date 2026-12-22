import type { Recipe } from "../recipe"

/** How the default theme draws Accordion. What it does is in components/base/accordion.tsx. */
const recipe = {
  "yk-accordion-item": "not-last:border-b not-last:border-border",
  "yk-accordion-trigger": "gap-4 rounded-lg py-3 text-start text-label",
  "yk-accordion-trigger-text": [
    "text-foreground/75 dark:text-foreground/85 not-aria-disabled:hover:text-foreground aria-expanded:text-foreground focus-visible:text-foreground aria-disabled:text-foreground",
    "not-aria-disabled:hover:[&_[data-slot=accordion-trigger-icon]]:text-foreground",
  ],
  "yk-accordion-trigger-after": "focus-visible:after:rounded-lg",
  "yk-accordion-trigger-icon": "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25]",
  "yk-accordion-trigger-chevron": "mt-0.5 text-muted-foreground/65 dark:text-muted-foreground/60 transition-transform duration-150 ease-out group-aria-expanded/accordion-trigger:rotate-180",
  "yk-accordion-content": "text-body-sm transition-[height] duration-150 ease-out data-ending-style:h-0 data-starting-style:h-0",
  "yk-accordion-content-text": "pb-4 [&_a]:underline [&_a]:underline-offset-3 [&_p:not(:last-child)]:mb-4",
} satisfies Recipe

export default recipe
