import type { Recipe } from "../recipe"

/** How the default theme draws Breadcrumb. What it does is in components/base/breadcrumb.tsx. */
const recipe = {
  "yk-breadcrumb-list": "gap-1.5",
  "yk-breadcrumb-list-text": "font-sans text-body-sm text-muted-foreground",
  "yk-breadcrumb-item": "gap-1.5",
  "yk-breadcrumb-item-offset": "has-[+[data-slot=breadcrumb-separator]]:me-5.5",
  "yk-breadcrumb-link": "gap-1.5 rounded-sm",
  "yk-breadcrumb-link-text": "transition-[color] duration-150 hover:text-foreground",
  "yk-breadcrumb-link-icon": "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25]",
  "yk-breadcrumb-page": "gap-1.5 font-medium text-foreground",
  "yk-breadcrumb-page-icon": "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25]",
  "yk-breadcrumb-separator": "w-4 shrink-0 items-center justify-center text-input-action",
  "yk-breadcrumb-separator-offset": "[[data-slot=breadcrumb-item]+&]:-ms-5.5",
  "yk-breadcrumb-separator-icon": "[&>svg:not([class*='size-'])]:size-4 [&>svg:not([class*='size-'])]:[stroke-width:2.25]",
  "yk-breadcrumb-separator-icon-flip": "rtl:-scale-x-100",
  "yk-breadcrumb-ellipsis": "size-4 shrink-0 items-center justify-center [&>svg]:size-4 [&>svg]:[stroke-width:2.25]",
  "yk-breadcrumb-ellipsis-button": "size-4 shrink-0 cursor-pointer items-center justify-center rounded-sm [&>svg]:size-4 [&>svg]:[stroke-width:2.25]",
  "yk-breadcrumb-ellipsis-button-text": "transition-[color] duration-150 hover:text-foreground data-popup-open:text-foreground",
} satisfies Recipe

export default recipe
