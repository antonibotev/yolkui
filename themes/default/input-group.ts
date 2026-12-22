import type { Recipe } from "../recipe"

/** How the default theme draws Input Group. What it does is in components/base/input-group.tsx. */
const recipe = {
  "yk-input-group": "gap-2 bg-soft text-foreground shadow-soft",
  "yk-input-group-text": "font-sans text-body md:text-body-sm",
  "yk-input-group-readonly": "has-[[readonly]]:bg-muted has-[[readonly]]:shadow-[inset_0_0_0_1px_var(--soft-ring)]",
  "yk-input-group-size-xs": "h-7 gap-1.5 px-2.5 md:text-caption",
  "yk-input-group-size-sm": "h-8 px-3",
  "yk-input-group-size-default": "h-9 px-3",
  "yk-input-group-size-lg": "h-10 px-3.5",
  "yk-input-group-shape-default": "rounded-lg",
  "yk-input-group-shape-pill": "rounded-full",
  "yk-input-group-shape-pill-size-xs": "px-3",
  "yk-input-group-shape-pill-size-sm": "px-3.5",
  "yk-input-group-shape-pill-size-default": "px-4",
  "yk-input-group-shape-pill-size-lg": "px-5",
  "yk-input-group-space": [
    // A file field's button segment owns its start padding (see the control).
    "has-[>input[type=file]]:ps-px",
    "has-[>[data-align=inline-start]>[data-slot=input-group-button]:first-child]:ps-1",
    "has-[>[data-align=inline-end]>[data-slot=input-group-button]:last-child]:pe-1",
    // A Popover puts focus guards around its trigger while its popup shows and closes, so the
    // button stops being the first or last child. It still counts as the edge, or the field would
    // grow as the popup opens.
    "has-[>[data-align=inline-start]>[data-slot=input-group-button]:nth-child(1_of_:not([data-base-ui-focus-guard]))]:ps-1",
    "has-[>[data-align=inline-end]>[data-slot=input-group-button]:nth-last-child(1_of_:not([data-base-ui-focus-guard]))]:pe-1",
  ],
  "yk-input-group-control": "h-[calc(100%-2px)] w-full min-w-0 flex-1 bg-transparent text-foreground",
  "yk-input-group-control-placeholder": "placeholder:text-muted-foreground",
  "yk-input-group-control-motion": "autofill:transition-[background-color] autofill:delay-[99999s] autofill:duration-0",
  "yk-input-group-control-autofill": "autofill:caret-foreground",
  "yk-input-group-control-file-offset": "file:me-3",
  "yk-input-group-control-file": "file:border-0 file:border-e file:border-solid file:border-soft-ring",
  "yk-input-group-control-file-sizes": [
    "file:bg-transparent file:py-0 file:ps-[calc(--spacing(3)-1px)] file:pe-3 file:rounded-s-[calc(var(--radius-lg)-1px)]",
    "in-data-[size=xs]:file:ps-[calc(--spacing(2.5)-1px)] in-data-[size=xs]:file:pe-2.5 in-data-[size=lg]:file:ps-[calc(--spacing(3.5)-1px)] in-data-[size=lg]:file:pe-3.5",
    "in-data-[shape=pill]:file:rounded-s-full in-data-[shape=pill]:file:ps-[calc(--spacing(4)-1px)]",
    "file:font-[inherit] file:text-[length:inherit] file:font-medium",
    "file:text-soft-foreground/75 dark:file:text-soft-foreground/85",
    "enabled:file:hover:bg-soft-hover enabled:file:hover:text-soft-foreground enabled:file:active:bg-soft-active enabled:file:active:text-soft-foreground",
  ],
  "yk-input-group-addon": "gap-2 text-muted-foreground",
  "yk-input-group-addon-icon": "[&>svg:not([class*='size-'])]:size-4 [&>svg:not([class*='size-'])]:[stroke-width:2.25] [&>svg]:shrink-0 in-data-[size=xs]:[&>svg:not([class*='size-'])]:size-3.5 in-data-[size=xs]:[&>svg:not([class*='size-'])]:[stroke-width:2.571]",
  "yk-input-group-addon-text": "gap-2 whitespace-nowrap text-muted-foreground [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25]",
  "yk-input-group-button": [
    "not-aria-disabled:hover:bg-transparent not-aria-disabled:active:bg-transparent",
    // Button keeps its fill while a popup it opens is open; a field's button never fills
    // (a combobox's chevron), only its glyph turns --foreground.
    "data-popup-open:bg-transparent",
  ],
  "yk-input-group-button-inset": "m-1 size-5 rounded-[1px]",
  "yk-input-group-button-text": [
    // In a pill field the button is a circle, concentric with the field's end.
    "in-data-[shape=pill]:rounded-full",
    "text-input-action dark:text-input-action",
  ],
} satisfies Recipe

export default recipe
