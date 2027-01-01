import type { Recipe } from "../recipe"

/** How the default theme draws Autocomplete. What it does is in components/base/autocomplete.tsx. */
const recipe = {
  "yk-autocomplete-field-glyph": "size-4 in-data-[size=xs]:size-3.5 in-data-[size=xs]:[stroke-width:2.571] md:in-data-[size=sm]:size-3.5 md:in-data-[size=sm]:[stroke-width:2.571]",
  "yk-autocomplete-end-padding-default-xs": "not-data-readonly:has-[[data-slot=autocomplete-clear]]:pe-0",
  "yk-autocomplete-end-padding-default-sm": "not-data-readonly:has-[[data-slot=autocomplete-clear]]:pe-0.5",
  "yk-autocomplete-end-padding-default": "not-data-readonly:has-[[data-slot=autocomplete-clear]]:pe-1",
  "yk-autocomplete-end-padding-default-lg": "not-data-readonly:has-[[data-slot=autocomplete-clear]]:pe-1.5",
  "yk-autocomplete-end-padding-pill-xs": "not-data-readonly:has-[[data-slot=autocomplete-clear]]:pe-0",
  "yk-autocomplete-end-padding-pill-sm": "not-data-readonly:has-[[data-slot=autocomplete-clear]]:pe-0.5",
  "yk-autocomplete-end-padding-pill-default": "not-data-readonly:has-[[data-slot=autocomplete-clear]]:pe-1",
  "yk-autocomplete-end-padding-pill-lg": "not-data-readonly:has-[[data-slot=autocomplete-clear]]:pe-1.5",
  "yk-autocomplete-input-group-addon": "gap-0",
  "yk-autocomplete-content": "min-w-40 flex-col rounded-lg bg-popover p-1 text-popover-foreground",
  "yk-autocomplete-content-surface": [
    "shadow-(--popover-shadow) ring-1 ring-hairline",
    "dark:[--accent:var(--muted)]",
    "font-sans text-body md:text-body-sm",
  ],
  "yk-autocomplete-content-motion": "transition-[opacity,scale] duration-150 ease-out",
  "yk-autocomplete-content-closed": "data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
  "yk-autocomplete-item-size": [
    "h-8 gap-2 ps-2 pe-2 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] md:[&_svg:not([class*='size-'])]:size-3.5 md:[&_svg:not([class*='size-'])]:[stroke-width:2.571]",
    "in-data-[size=xs]:h-6 in-data-[size=xs]:gap-1.5 in-data-[size=xs]:ps-1.5 in-data-[size=xs]:pe-1.5 in-data-[size=xs]:md:text-caption",
    "in-data-[size=sm]:h-7",
    "in-data-[size=lg]:h-9 in-data-[size=lg]:ps-2.5 in-data-[size=lg]:pe-2.5",
  ],
  "yk-autocomplete-item": "rounded-sm",
  "yk-autocomplete-item-highlighted": "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
  "yk-autocomplete-label": "h-7 items-center ps-2 pe-2 text-caption font-medium text-muted-foreground",
  "yk-autocomplete-label-sizes": "in-data-[size=xs]:h-6 in-data-[size=xs]:ps-1.5 in-data-[size=lg]:ps-2.5",
  "yk-autocomplete-empty": "px-2 py-1.5 text-muted-foreground",
  "yk-autocomplete-status": "gap-2 px-2 py-1.5 text-muted-foreground",
  "yk-autocomplete-separator": "-mx-1 my-1 h-px bg-border",
} satisfies Recipe

export default recipe
