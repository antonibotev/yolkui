import type { Recipe } from "../recipe"

/** How the default theme draws Carousel. What it does is in components/base/carousel.tsx. */
const recipe = {
  "yk-carousel": "font-sans",
  "yk-carousel-content-row": "-ms-4",
  "yk-carousel-content-column": "-mt-4",
  "yk-carousel-item": "ps-4",
  "yk-carousel-item-vertical": "pt-4",
  "yk-carousel-chevron-icon": "group-data-[orientation=horizontal]/carousel-button:rtl:-scale-x-100 group-data-[orientation=vertical]/carousel-button:rotate-90",
  "yk-carousel-previous": "rounded-full",
  "yk-carousel-next": "rounded-full",
  "yk-carousel-indicators": "mt-2 flex min-h-6",
  "yk-carousel-indicator": "h-6 cursor-pointer touch-manipulation items-center justify-center rounded-md px-1",
  "yk-carousel-indicator-dot": "h-2 w-2 rounded-full bg-muted-foreground/40 group-hover/indicator:bg-muted-foreground group-data-current/indicator:w-4 group-data-current/indicator:bg-foreground",
} satisfies Recipe

export default recipe
