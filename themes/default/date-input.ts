import type { Recipe } from "../recipe"

/** How the default theme draws Date Input. What it does is in components/base/date-input.tsx. */
const recipe = {
  "yk-date-input-segment": "text-muted-foreground",
  "yk-date-input-literal": "px-0.5",
  "yk-date-input-segment-surface": "rounded-xs bg-transparent px-0.5 text-center caret-transparent",
  "yk-date-input-segment-states": [
    "placeholder:text-muted-foreground",
    // Tab selects an input's text, and the browser's own selection colour would sit on top of the tint.
    "selection:bg-transparent selection:text-inherit",
    // The focused part wears the tint of selected text. Not while read-only: it takes no typing.
    "not-read-only:focus:bg-info-subtle dark:not-read-only:focus:bg-info/15",
  ],
  "yk-date-input": "-mx-0.5",
  "yk-date-input-space": "gap-0",
  "yk-date-input-span-offset": "-mx-0.5",
  "yk-date-input-size": "size-px",
} satisfies Recipe

export default recipe
