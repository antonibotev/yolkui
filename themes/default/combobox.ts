import type { Recipe } from "../recipe"

/** How the default theme draws Combobox. What it does is in components/base/combobox.tsx. */
const recipe = {
  "yk-combobox-field-glyph": "size-4 in-data-[size=xs]:size-3.5 in-data-[size=xs]:[stroke-width:2.571] md:in-data-[size=sm]:size-3.5 md:in-data-[size=sm]:[stroke-width:2.571]",
  "yk-combobox-small-x-icon": "size-3",
  "yk-combobox-small-plus-icon": "size-3.5",
  "yk-combobox-end-padding-default-xs": "not-data-readonly:has-[[data-slot=combobox-trigger],[data-slot=combobox-clear]]:pe-0",
  "yk-combobox-end-padding-default-sm": "not-data-readonly:has-[[data-slot=combobox-trigger],[data-slot=combobox-clear]]:pe-0.5",
  "yk-combobox-end-padding-default": "not-data-readonly:has-[[data-slot=combobox-trigger],[data-slot=combobox-clear]]:pe-1",
  "yk-combobox-end-padding-default-lg": "not-data-readonly:has-[[data-slot=combobox-trigger],[data-slot=combobox-clear]]:pe-1.5",
  "yk-combobox-end-padding-pill-xs": "not-data-readonly:has-[[data-slot=combobox-trigger],[data-slot=combobox-clear]]:pe-0",
  "yk-combobox-end-padding-pill-sm": "not-data-readonly:has-[[data-slot=combobox-trigger],[data-slot=combobox-clear]]:pe-0.5",
  "yk-combobox-end-padding-pill-default": "not-data-readonly:has-[[data-slot=combobox-trigger],[data-slot=combobox-clear]]:pe-1",
  "yk-combobox-end-padding-pill-lg": "not-data-readonly:has-[[data-slot=combobox-trigger],[data-slot=combobox-clear]]:pe-1.5",
  "yk-combobox-input-group-addon": "gap-0",
  "yk-combobox-input-combobox-clear": "me-0",
  "yk-combobox-content": "min-w-40 flex-col rounded-lg bg-popover p-1 text-popover-foreground",
  "yk-combobox-content-surface": [
    "shadow-(--popover-shadow) ring-1 ring-hairline",
    "dark:[--accent:var(--muted)]",
    "font-sans text-body md:text-body-sm",
  ],
  "yk-combobox-content-motion": "transition-[opacity,scale] duration-150 ease-out",
  "yk-combobox-content-closed": "data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
  "yk-combobox-search": "-mx-1 -mt-1 mb-1 flex h-9 shrink-0 items-center gap-2 border-b border-border px-3 text-muted-foreground [&>svg]:size-4 [&>svg]:[stroke-width:2.25]",
  "yk-combobox-search-input": "bg-transparent text-popover-foreground",
  "yk-combobox-search-input-placeholder": "placeholder:text-muted-foreground",
  "yk-combobox-item-size": [
    "h-8 gap-2 ps-2 pe-2 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] md:[&_svg:not([class*='size-'])]:size-3.5 md:[&_svg:not([class*='size-'])]:[stroke-width:2.571]",
    "in-data-[size=xs]:h-6 in-data-[size=xs]:gap-1.5 in-data-[size=xs]:ps-1.5 in-data-[size=xs]:pe-1.5 in-data-[size=xs]:md:text-caption in-data-[size=xs]:[&_svg:not([class*='size-'])]:size-3.5 in-data-[size=xs]:[&_svg:not([class*='size-'])]:[stroke-width:2.571]",
    "in-data-[size=sm]:h-7",
    "in-data-[size=lg]:h-9 in-data-[size=lg]:ps-2.5 in-data-[size=lg]:pe-2.5",
  ],
  "yk-combobox-item": "rounded-sm",
  "yk-combobox-item-highlighted": "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
  "yk-combobox-label": "h-7 items-center ps-2 pe-2 text-caption font-medium text-muted-foreground",
  "yk-combobox-label-sizes": "in-data-[size=xs]:h-6 in-data-[size=xs]:ps-1.5 in-data-[size=lg]:ps-2.5",
  "yk-combobox-empty": "px-2 py-1.5 text-muted-foreground",
  "yk-combobox-separator": "-mx-1 my-1 h-px bg-border",
  "yk-combobox-chips": "min-h-9 w-full min-w-0 flex-wrap items-center gap-1.25 rounded-lg bg-soft p-1.5 text-foreground shadow-soft",
  "yk-combobox-chips-text": "font-sans text-body md:text-body-sm",
  "yk-combobox-chips-readonly": "has-[[data-slot=combobox-chips-trigger][data-readonly]]:bg-muted has-[[data-slot=combobox-chips-trigger][data-readonly]]:shadow-[inset_0_0_0_1px_var(--soft-ring)]",
  "yk-combobox-chip": "h-6 max-w-full min-w-0 items-stretch overflow-hidden rounded-sm bg-secondary text-caption font-medium text-secondary-foreground",
  "yk-combobox-chip-after": "after:rounded-[inherit] after:inset-ring after:inset-ring-secondary-foreground/7 dark:after:inset-ring-secondary-foreground/10",
  "yk-combobox-chip-text": "px-2",
  "yk-combobox-chip-remove": "w-[calc(--spacing(6)+1px)] shrink-0 cursor-pointer items-center justify-center border-s border-secondary-foreground/7 text-muted-foreground dark:border-secondary-foreground/10",
  "yk-combobox-chip-remove-hover": "not-aria-disabled:hover:bg-secondary-hover not-aria-disabled:hover:text-foreground not-aria-disabled:active:bg-secondary-active",
  "yk-combobox-chips-trigger": "h-6 min-w-6 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-dashed text-muted-foreground",
  "yk-combobox-chips-trigger-space": "gap-1 ps-1 pe-2 [[data-slot=combobox-chip]~&]:gap-0 [[data-slot=combobox-chip]~&]:px-0",
  "yk-combobox-chips-trigger-surface": [
    // A step lighter than --input-action (gray-400/500, both modes): gray-300/400 on
    // light, a step toward the page on dark (gray-500/600). Primitives, as Switch's
    // thumb: no semantic token sits on those steps.
    "border-[color-mix(in_oklab,var(--color-gray-300),var(--color-gray-400))] dark:border-[color-mix(in_oklab,var(--color-gray-500),var(--color-gray-600))]",
    // Never lit while disabled; the field fades as a whole, so the + does not fade again.
    "not-data-disabled:not-data-readonly:hover:bg-accent not-data-disabled:not-data-readonly:hover:text-foreground not-data-disabled:not-data-readonly:active:bg-accent-active data-popup-open:bg-accent data-popup-open:text-foreground",
  ],
  "yk-combobox-chips-placeholder": "text-caption",
  "yk-combobox-chip-input": "h-6 min-w-16 flex-1 bg-transparent ps-1",
  "yk-combobox-chip-input-placeholder": "placeholder:text-muted-foreground",
} satisfies Recipe

export default recipe
