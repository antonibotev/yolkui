import type { Recipe } from "../recipe"

/** How the default theme draws Segmented Control. What it does is in components/base/segmented-control.tsx. */
const recipe = {
  "yk-segmented-control": "bg-segment-track font-medium",
  "yk-segmented-control-size-xs": "[--segment-h:--spacing(7)] text-label-sm [--segment-px:--spacing(2.5)] [--segment-icon-px:--spacing(2)] [--segment-gap:--spacing(1)]",
  "yk-segmented-control-size-sm": "[--segment-h:--spacing(8)] text-label [--segment-px:--spacing(3)] [--segment-icon-px:--spacing(2)] [--segment-gap:--spacing(1)]",
  "yk-segmented-control-size-default": "[--segment-h:--spacing(9)] text-label [--segment-px:--spacing(4)] [--segment-icon-px:--spacing(3)] [--segment-gap:--spacing(2)]",
  "yk-segmented-control-size-lg": "[--segment-h:--spacing(10)] text-label [--segment-px:--spacing(6)] [--segment-icon-px:--spacing(4)] [--segment-gap:--spacing(2.5)]",
  "yk-segmented-control-shape-default": "rounded-lg",
  "yk-segmented-control-shape-pill": "rounded-full",
  "yk-segmented-control-indicator": "rounded-[inherit]",
  "yk-segmented-control-indicator-surface": "bg-segment-indicator shadow-soft",
  "yk-segmented-control-indicator-motion": "transition-[left,width] duration-200 ease-out",
  "yk-segmented-control-item": "gap-(--segment-gap) rounded-[inherit]",
  "yk-segmented-control-item-space": "px-(--segment-px) has-[>svg:first-child]:ps-(--segment-icon-px) has-[>svg:last-child]:pe-(--segment-icon-px)",
  "yk-segmented-control-item-icon-only": "has-[>svg:only-child]:px-0",
  "yk-segmented-control-item-icon": "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] in-data-[size=xs]:[&_svg:not([class*='size-'])]:size-3.5 in-data-[size=xs]:[&_svg:not([class*='size-'])]:[stroke-width:2.571] in-data-[size=sm]:[&_svg:not([class*='size-'])]:size-3.5 in-data-[size=sm]:[&_svg:not([class*='size-'])]:[stroke-width:2.571]",
  "yk-segmented-control-item-surface": [
    // Before the indicator is measured the checked item draws the surface.
    "[[data-slot=segmented-control]:not([data-indicator=ready])_&]:data-checked:bg-segment-indicator [[data-slot=segmented-control]:not([data-indicator=ready])_&]:data-checked:shadow-soft",
    // Text rests at secondary's 65% (70% dark); hover and press only bring it to
    // full strength, never a fill. The sliding selection is the feedback.
    "text-secondary-foreground/65 dark:text-secondary-foreground/70",
    "not-data-disabled:hover:text-secondary-foreground focus-visible:text-secondary-foreground",
    "data-checked:text-soft-foreground transition-[color]",
  ],
  "yk-segmented-control-item-disabled": "data-disabled:text-secondary-foreground",
} satisfies Recipe

export default recipe
