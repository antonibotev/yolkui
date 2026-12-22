import type { Recipe } from "../recipe"

/** How the default theme draws Rating. What it does is in components/base/rating.tsx. */
const recipe = {
  "yk-rating": "gap-0.5 font-sans",
  "yk-rating-size-sm": "[--rating-size:--spacing(4)] [--rating-stroke:2.25]",
  "yk-rating-size-default": "[--rating-size:--spacing(5)] [--rating-stroke:1.8]",
  "yk-rating-size-lg": "[--rating-size:--spacing(6)] [--rating-stroke:2]",
  "yk-rating-item": "text-input",
  "yk-rating-item-icon": "[&_svg]:[stroke-width:var(--rating-stroke)]",
  "yk-rating-item-radius": "has-focus-visible:rounded-sm",
  "yk-rating-item-fill": "w-[calc(var(--rating-fill)*100%)] overflow-hidden text-foreground",
  "yk-rating-item-fill-icon": "[&_svg]:fill-current",
  "yk-rating-radio": "w-1/2",
} satisfies Recipe

export default recipe
