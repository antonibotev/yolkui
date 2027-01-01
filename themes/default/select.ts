import type { Recipe } from "../recipe"

/** How the default theme draws Select. What it does is in components/base/select.tsx. */
const recipe = {
  "yk-select-trigger": "gap-2",
  "yk-select-trigger-text": [
    // 16px on phones (iOS zooms into smaller fields); 14px from md up. The list's
    // items use the same size, so the chosen item's text lands on the trigger's.
    "font-sans text-body text-foreground md:text-body-sm",
    // No value yet: the placeholder reads muted, as Input's.
    "**:data-placeholder:text-muted-foreground",
  ],
  "yk-select-trigger-variant-soft": [
    "bg-soft shadow-soft",
    "not-data-disabled:not-data-readonly:not-focus-visible:not-aria-invalid:hover:shadow-soft-hover",
  ],
  "yk-select-trigger-variant-soft-readonly": "data-readonly:bg-muted data-readonly:shadow-[inset_0_0_0_1px_var(--soft-ring)]",
  "yk-select-trigger-variant-outline": [
    "border border-outline-border bg-outline-fill",
    "not-data-disabled:not-data-readonly:hover:bg-accent not-data-disabled:not-data-readonly:active:bg-outline-fill-active",
  ],
  "yk-select-trigger-variant-secondary": [
    "bg-secondary font-medium text-secondary-foreground",
    "not-data-disabled:not-data-readonly:hover:bg-secondary-hover not-data-disabled:not-data-readonly:active:bg-secondary-active",
  ],
  "yk-select-trigger-size-xs": "h-7 gap-1.5 ps-2.5 pe-1.75 md:text-caption [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]",
  "yk-select-trigger-size-sm": "h-8 ps-3 pe-2 md:pe-2.25 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] md:[&_svg:not([class*='size-'])]:size-3.5 md:[&_svg:not([class*='size-'])]:[stroke-width:2.571]",
  "yk-select-trigger-size-default": "h-9 ps-3 pe-2.5 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25]",
  "yk-select-trigger-size-lg": "h-10 ps-3.5 pe-3 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25]",
  "yk-select-trigger-shape-default": "rounded-lg",
  "yk-select-trigger-shape-pill": "rounded-full",
  "yk-select-trigger-shape-pill-size-xs": "ps-3",
  "yk-select-trigger-shape-pill-size-sm": "ps-3.5",
  "yk-select-trigger-shape-pill-size-default": "ps-4",
  "yk-select-trigger-shape-pill-size-lg": "ps-5",
  "yk-select-icon": "text-muted-foreground",
  "yk-select-content": "rounded-lg bg-popover p-1 text-popover-foreground",
  "yk-select-content-surface": [
    "shadow-(--popover-shadow) ring-1 ring-hairline",
    // On dark --accent (the item's hover) sits half a step above --popover and
    // barely shows; the list points it at --muted, a full step above.
    "dark:[--accent:var(--muted)]",
    "font-sans text-body md:text-body-sm",
  ],
  "yk-select-content-motion": "transition-[opacity,scale] duration-150 ease-out",
  "yk-select-content-closed": [
    "data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
    "data-[side=none]:duration-0 data-[side=none]:data-starting-style:scale-100 data-[side=none]:data-ending-style:scale-100",
  ],
  "yk-select-item-size": [
    "h-8 gap-2 ps-2 pe-2 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] md:[&_svg:not([class*='size-'])]:size-3.5 md:[&_svg:not([class*='size-'])]:[stroke-width:2.571]",
    "in-data-[size=xs]:h-6 in-data-[size=xs]:gap-1.5 in-data-[size=xs]:ps-1.5 in-data-[size=xs]:pe-1.5 in-data-[size=xs]:md:text-caption in-data-[size=xs]:[&_svg:not([class*='size-'])]:size-3.5 in-data-[size=xs]:[&_svg:not([class*='size-'])]:[stroke-width:2.571]",
    "in-data-[size=sm]:h-7",
    "in-data-[size=lg]:h-9 in-data-[size=lg]:ps-2.5 in-data-[size=lg]:pe-2.5",
  ],
  "yk-select-label": "h-7 items-center ps-2 pe-2 text-caption font-medium text-muted-foreground",
  "yk-select-label-sizes": "in-data-[size=xs]:h-6 in-data-[size=xs]:ps-1.5 in-data-[size=lg]:ps-2.5",
  "yk-select-item": "rounded-sm",
  "yk-select-item-highlighted": "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
  "yk-select-separator": "-mx-1 my-1 h-px bg-border",
  "yk-select-scroll-arrow": "h-6 cursor-default items-center justify-center bg-popover text-muted-foreground [&_svg]:size-4 [&_svg]:[stroke-width:2.25]",
  "yk-select-scroll-up-button": "rounded-t-lg",
  "yk-select-scroll-down-button": "rounded-b-lg",
} satisfies Recipe

export default recipe
