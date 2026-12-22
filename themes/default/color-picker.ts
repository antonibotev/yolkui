import type { Recipe } from "../recipe"

/** How the default theme draws Color Picker. What it does is in components/base/color-picker.tsx. */
const recipe = {
  "yk-color-picker-checkerboard": "bg-[conic-gradient(var(--color-gray-300)_25%,white_0_50%,var(--color-gray-300)_0_75%,white_0)] bg-size-[8px_8px]",
  "yk-color-picker": "max-w-64 min-w-0 flex-col gap-3 font-sans text-body-sm text-foreground",
  "yk-color-picker-area": "h-40 w-full touch-none rounded-md",
  "yk-color-picker-area-surface": [
    "bg-[linear-gradient(to_top,#000,transparent),linear-gradient(to_right,#fff,var(--color-picker-hue))]",
    "ring-1 ring-hairline ring-inset",
  ],
  "yk-color-picker-area-thumb": "size-4 -translate-1/2 rounded-full border-2 border-white bg-(--color-picker-opaque) shadow-[0_0_0_1px_rgb(0_0_0/0.3),0_1px_3px_rgb(0_0_0/0.3)]",
  "yk-color-picker-slider-control": "h-4",
  "yk-color-picker-slider-track": "h-3 w-full rounded-full",
  "yk-color-picker-slider-track-edge": "rounded-full ring-1 ring-hairline ring-inset",
  "yk-color-picker-slider-thumb": "size-4 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.3),0_1px_3px_rgb(0_0_0/0.3)]",
  "yk-color-picker-slider-thumb-hue": "bg-(--color-picker-hue)",
  "yk-color-picker-slider-thumb-alpha": "bg-(--color-picker-opaque)",
  "yk-color-picker-swatch": "size-8 shrink-0 overflow-hidden rounded-md",
  "yk-color-picker-swatch-fill": "rounded-[inherit] bg-(--color-picker-color) ring-1 ring-hairline ring-inset",
  "yk-color-picker-input": "font-mono",
  "yk-color-picker-swatches": "gap-1.5",
  "yk-color-picker-swatch-item": "size-6 shrink-0 cursor-pointer overflow-hidden rounded-md",
  "yk-color-picker-swatch-item-edge": "rounded-[inherit] ring-1 ring-hairline ring-inset",
} satisfies Recipe

export default recipe
