import type { Recipe } from "../recipe"

/** How the default theme draws Date Picker. What it does is in components/base/date-picker.tsx. */
const recipe = {
  "yk-date-picker-field-buttons-input-group-addon": "ms-1 gap-0",
  "yk-date-picker-presets": "gap-0.5 border-b border-hairline p-2 md:min-w-32 md:flex-col md:flex-nowrap md:border-e md:border-b-0",
  "yk-date-picker-presets-button": "aria-pressed:bg-accent aria-pressed:text-foreground",
  "yk-date-picker-popover-content": "p-0",
  "yk-date-picker-date-range-separator": "px-1.5 text-muted-foreground",
  "yk-date-picker-date-range-picker-popover-content": "p-0",
} satisfies Recipe

export default recipe
