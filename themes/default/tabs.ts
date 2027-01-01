import type { Recipe } from "../recipe"

/** How the default theme draws Tabs. What it does is in components/base/tabs.tsx. */
const recipe = {
  "yk-tabs": "gap-6",
  "yk-tabs-list": "font-medium",
  "yk-tabs-list-size-xs": "[--tabs-h:--spacing(7)] text-label-sm [--tabs-px:--spacing(2.5)] [--tabs-icon-px:--spacing(2)] [--tabs-gap:--spacing(1)]",
  "yk-tabs-list-size-sm": "[--tabs-h:--spacing(8)] text-label [--tabs-px:--spacing(3)] [--tabs-icon-px:--spacing(2)] [--tabs-gap:--spacing(1)]",
  "yk-tabs-list-size-default": "[--tabs-h:--spacing(9)] text-label [--tabs-px:--spacing(4)] [--tabs-icon-px:--spacing(3)] [--tabs-gap:--spacing(2)]",
  "yk-tabs-list-size-lg": "[--tabs-h:--spacing(10)] text-label [--tabs-px:--spacing(6)] [--tabs-icon-px:--spacing(4)] [--tabs-gap:--spacing(2.5)]",
  "yk-tabs-list-shape-default": "rounded-lg",
  "yk-tabs-list-shape-pill": "rounded-full",
  "yk-tabs-list-variant-default": "bg-segment-track",
  "yk-tabs-list-variant-line": "rounded-none shadow-[inset_0_-1px_0_var(--border)]",
  "yk-tabs-list-variant-line-vertical": "data-[orientation=vertical]:shadow-[inset_1px_0_0_var(--border)] rtl:data-[orientation=vertical]:shadow-[inset_-1px_0_0_var(--border)]",
  "yk-tabs-scroller": "-m-1 w-fit max-w-[calc(100%+--spacing(2))] overflow-x-auto overflow-y-hidden overscroll-x-contain p-1",
  "yk-tabs-scroller-horizontal": "has-[>[data-variant=line][data-orientation=horizontal]]:w-[calc(100%+--spacing(2))]",
  "yk-tabs-indicator": "rounded-[inherit]",
  "yk-tabs-indicator-surface": "bg-segment-indicator shadow-soft",
  "yk-tabs-indicator-motion": "transition-[left,width,top,height] duration-200 ease-out",
  "yk-tabs-indicator-line": "group-data-[variant=line]/tabs-list:bg-foreground group-data-[variant=line]/tabs-list:shadow-none",
  "yk-tabs-indicator-horizontal": "group-data-[variant=line]/tabs-list:data-[orientation=horizontal]:h-px",
  "yk-tabs-indicator-vertical": "group-data-[variant=line]/tabs-list:data-[orientation=vertical]:w-px",
  "yk-tabs-trigger": "gap-(--tabs-gap) rounded-[inherit]",
  "yk-tabs-trigger-space": "px-(--tabs-px) has-[>svg:first-child]:ps-(--tabs-icon-px) has-[>svg:last-child]:pe-(--tabs-icon-px)",
  "yk-tabs-trigger-icon-only": "has-[>svg:only-child]:px-0",
  "yk-tabs-trigger-icon": "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] in-data-[size=xs]:[&_svg:not([class*='size-'])]:size-3.5 in-data-[size=xs]:[&_svg:not([class*='size-'])]:[stroke-width:2.571] in-data-[size=sm]:[&_svg:not([class*='size-'])]:size-3.5 in-data-[size=sm]:[&_svg:not([class*='size-'])]:[stroke-width:2.571]",
  "yk-tabs-trigger-text": [
    // Text rests at secondary's 65% (70% dark), as SegmentedControl. Hover and press only bring it to
    // full strength, never a fill: the sliding selection is the feedback.
    "text-secondary-foreground/65 dark:text-secondary-foreground/70",
    "not-aria-disabled:hover:text-secondary-foreground focus-visible:text-secondary-foreground",
    "data-active:text-soft-foreground transition-[color]",
  ],
  "yk-tabs-trigger-disabled": "aria-disabled:text-secondary-foreground",
  "yk-tabs-trigger-line": "group-data-[variant=line]/tabs-list:rounded-md group-data-[variant=line]/tabs-list:data-active:text-foreground",
} satisfies Recipe

export default recipe
