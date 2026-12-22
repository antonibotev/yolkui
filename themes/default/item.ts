import type { Recipe } from "../recipe"

/** How the default theme draws Item. What it does is in components/base/item.tsx. */
const recipe = {
  "yk-item-group": "has-data-[variant=muted]:gap-2 has-data-[variant=outline]:gap-2",
  "yk-item-variant-default": "border-transparent",
  "yk-item-variant-outline": "border-border",
  "yk-item-variant-muted": "border-transparent bg-muted/50",
  "yk-item-size-default": "gap-4 p-4",
  "yk-item-size-sm": "gap-2.5 px-4 py-3",
  "yk-item-size-xs": "gap-2 px-3 py-2 in-data-[slot=dropdown-menu-content]:p-0 in-data-[slot=menubar-content]:p-0",
  "yk-item": "rounded-lg border font-sans text-body-sm text-foreground",
  "yk-item-hover": "[:is(a,button)&]:hover:bg-accent [:is(a,button)&]:active:bg-accent-active",
  "yk-item-media": "gap-2",
  "yk-item-media-motion": "group-has-data-[slot=item-description]/item:translate-y-0.5",
  "yk-item-media-text": "text-muted-foreground [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25]",
  "yk-item-media-image": "size-10 overflow-hidden rounded-md group-data-[size=sm]/item:size-8 group-data-[size=xs]/item:size-6 group-data-[size=xs]/item:rounded-sm",
  "yk-item-content": "gap-1 group-data-[size=xs]/item:gap-0",
  "yk-item-title": "gap-2 text-label leading-snug underline-offset-4",
  "yk-item-description": "text-body-sm font-normal text-pretty text-muted-foreground group-data-[size=xs]/item:text-caption",
  "yk-item-description-link": "[&_a]:rounded-xs [&_a]:underline [&_a]:underline-offset-4",
  "yk-item-description-hover": "[&_a:hover]:text-foreground",
  "yk-item-actions": "gap-2",
  "yk-item-header": "gap-2",
  "yk-item-footer": "gap-2",
} satisfies Recipe

export default recipe
