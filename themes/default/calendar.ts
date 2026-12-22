import type { Recipe } from "../recipe"

/** How the default theme draws Calendar. What it does is in components/base/calendar.tsx. */
const recipe = {
  "yk-calendar-chevron-icon": "size-4 [nav_&]:rtl:-scale-x-100",
  "yk-calendar-day-cell": "p-0",
  "yk-calendar-day-cell-range": [
    "data-range-middle:bg-accent",
    // The half band behind each end, towards the range. A start at the row's end
    // (or an end at its start) has nothing to join, so it draws none.
    "data-range-start:bg-linear-to-r data-range-start:rtl:bg-linear-to-l",
    "data-range-end:bg-linear-to-l data-range-end:rtl:bg-linear-to-r",
    "data-range-start:from-transparent data-range-start:from-50% data-range-start:to-accent data-range-start:to-50%",
    "data-range-end:from-transparent data-range-end:from-50% data-range-end:to-accent data-range-end:to-50%",
    "data-range-start:last:bg-none data-range-end:first:bg-none [[data-week-number]+&]:data-range-end:bg-none",
  ],
  "yk-calendar-day-cell-today": [
    // A calendar without a mode shows days as text: today keeps its fill there too.
    "data-today:not-has-[button]:rounded-lg data-today:not-has-[button]:bg-accent",
    "text-body-sm leading-(--cell-size) not-has-[button]:text-foreground",
  ],
  "yk-calendar-day": "rounded-lg font-sans text-body-sm text-foreground",
  "yk-calendar-day-today": [
    "data-outside:text-muted-foreground",
    // D: today is the hover fill, at full strength.
    // Hovered, it goes a step darker, so the pointer still shows on it.
    "data-today:not-data-selected:bg-accent data-today:not-data-selected:text-accent-foreground",
  ],
  "yk-calendar-day-selected": [
    // G: the picked day, and both ends of a range.
    "data-selected-single:bg-primary data-selected-single:text-primary-foreground",
    "data-range-start:bg-primary data-range-start:text-primary-foreground data-range-end:bg-primary data-range-end:text-primary-foreground",
  ],
  "yk-calendar-day-text": "data-range-middle:rounded-none data-range-middle:focus-visible:rounded-lg data-range-middle:text-accent-foreground",
  "yk-calendar-week-number-cell": "p-0 font-normal",
  "yk-calendar-day-picker": "p-3 [--cell-size:--spacing(8)]",
  "yk-calendar-months": "gap-4",
  "yk-calendar-month": "gap-2",
  "yk-calendar-month-caption": "px-(--cell-size)",
  "yk-calendar-caption-label": "text-label text-foreground",
  "yk-calendar-caption-label-text": "h-7 items-center gap-1 rounded-lg ps-2 pe-1.5 [&>svg]:size-3.5 [&>svg]:[stroke-width:2.571] [&>svg]:text-muted-foreground",
  "yk-calendar-dropdowns": "gap-1.5",
  "yk-calendar-dropdown-root": "rounded-lg inset-ring inset-ring-border",
  "yk-calendar-dropdown": "bg-popover",
  "yk-calendar-month-grid": "border-collapse",
  "yk-calendar-weekday": "p-0 text-caption font-normal text-muted-foreground",
  "yk-calendar-week": "mt-2",
  "yk-calendar-week-number-header": "p-0",
  "yk-calendar-week-number": "text-caption text-muted-foreground",
} satisfies Recipe

export default recipe
