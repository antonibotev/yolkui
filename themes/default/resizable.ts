import type { Recipe } from "../recipe"

/** How the default theme draws Resizable. What it does is in components/base/resizable.tsx. */
const recipe = {
  "yk-resizable-handle": "w-px shrink-0 items-center justify-center bg-border",
  "yk-resizable-handle-horizontal": "aria-[orientation=horizontal]:h-px",
  "yk-resizable-handle-hover": "data-[separator=hover]:bg-input data-[separator=active]:bg-ring",
  "yk-resizable-handle-surface": "focus-visible:bg-ring",
  "yk-resizable-handle-grip": "h-6 w-1 shrink-0 rounded-full bg-border ring-2 ring-background",
  "yk-resizable-handle-grip-surface": [
    "in-aria-[orientation=horizontal]:h-1 in-aria-[orientation=horizontal]:w-6",
    "in-data-[separator=hover]:bg-input in-data-[separator=active]:bg-ring",
  ],
} satisfies Recipe

export default recipe
