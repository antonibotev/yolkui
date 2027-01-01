import type { Recipe } from "../recipe"

/** How the default theme draws Pagination. What it does is in components/base/pagination.tsx. */
const recipe = {
  "yk-pagination-link-width-xs": "min-w-7 px-1",
  "yk-pagination-link-width-sm": "min-w-8 px-1",
  "yk-pagination-link-width-default": "min-w-9 px-1",
  "yk-pagination-link-width-lg": "min-w-10 px-1 max-sm:min-w-9",
  "yk-pagination-edge-on-phone-xs": "max-sm:w-7 max-sm:px-0!",
  "yk-pagination-edge-on-phone-sm": "max-sm:w-8 max-sm:px-0!",
  "yk-pagination-edge-on-phone-default": "max-sm:w-9 max-sm:px-0!",
  "yk-pagination-edge-on-phone-lg": "max-sm:w-9 max-sm:px-0!",
  "yk-pagination-edge-compact-xs": "w-7 px-0!",
  "yk-pagination-edge-compact-sm": "w-8 px-0!",
  "yk-pagination-edge-compact-default": "w-9 px-0!",
  "yk-pagination-edge-compact-lg": "w-9 px-0!",
  "yk-pagination-ellipsis-box-xs": "size-7 [&>svg]:size-3.5 [&>svg]:[stroke-width:2.571]",
  "yk-pagination-ellipsis-box-sm": "size-8 [&>svg]:size-3.5 [&>svg]:[stroke-width:2.571]",
  "yk-pagination-ellipsis-box-default": "size-9 [&>svg]:size-4 [&>svg]:[stroke-width:2.25]",
  "yk-pagination-ellipsis-box-lg": "h-10 w-10 max-sm:w-9 [&>svg]:size-4 [&>svg]:[stroke-width:2.25]",
  "yk-pagination-narrow-large": "w-9",
  "yk-pagination-link-narrow": "min-w-9",
  "yk-pagination-content": "gap-1",
  "yk-pagination-link-active": "text-foreground dark:text-foreground",
  "yk-pagination-chevron-icon": "rtl:-scale-x-100",
  "yk-pagination-ellipsis": "text-muted-foreground",
} satisfies Recipe

export default recipe
