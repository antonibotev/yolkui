import type { Recipe } from "../recipe"

/** How the default theme draws Slider. What it does is in components/base/slider.tsx. */
const recipe = {
  "yk-slider": "gap-x-3 gap-y-2",
  "yk-slider-control": "h-5",
  "yk-slider-control-vertical": "data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:w-5",
  "yk-slider-track": "rounded-full bg-muted",
  "yk-slider-track-size": "data-[orientation=horizontal]:h-1 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1",
  "yk-slider-range": "bg-primary",
  "yk-slider-thumb": "size-5 shrink-0 rounded-full bg-switch-thumb",
  "yk-slider-thumb-surface": [
    "shadow-[0_var(--slider-lift-y,1px)_var(--slider-lift-blur,3px)_0_var(--slider-lift,var(--soft-lift)),inset_0_var(--soft-edge-offset)_0_0_var(--switch-thumb-edge),inset_0_0_0_1px_var(--switch-thumb-ring)]",
    // Hover: the knob lifts. Its ring goes 22% → 32% and its
    // shadow deepens (2px down, 6px blur); on dark the fill steps up to gray-500
    // and the ring and top edge to 26% white. Tailwind's hover: sits inside
    // @media (hover: hover), so a tap on a phone leaves nothing raised. An
    // invalid knob keeps its red ring; a disabled one never lifts. No
    // transition yet, as every control.
    "not-group-data-disabled/slider:hover:[--slider-lift-y:2px] not-group-data-disabled/slider:hover:[--slider-lift-blur:6px]",
    "not-group-data-disabled/slider:hover:[--slider-lift:color-mix(in_oklab,var(--foreground)_14%,transparent)]",
    "not-data-invalid:not-group-data-disabled/slider:hover:[--switch-thumb-ring:color-mix(in_oklab,var(--foreground)_32%,transparent)]",
  ],
  "yk-slider-thumb-hover": [
    "dark:not-group-data-disabled/slider:hover:[--slider-lift:color-mix(in_oklab,var(--color-black)_45%,transparent)]",
    "dark:not-group-data-disabled/slider:hover:[--switch-thumb-edge:color-mix(in_oklab,var(--foreground)_26%,transparent)]",
    "dark:not-data-invalid:not-group-data-disabled/slider:hover:[--switch-thumb-ring:color-mix(in_oklab,var(--foreground)_26%,transparent)]",
  ],
  "yk-slider-marks": "h-6",
  "yk-slider-tick": "h-1.5 w-px -translate-x-1/2 bg-muted-foreground/40",
  "yk-slider-mark-label": "font-mono text-caption whitespace-nowrap text-muted-foreground",
  "yk-slider-label": "text-label text-foreground",
  "yk-slider-value": "font-mono text-body-sm text-muted-foreground",
} satisfies Recipe

export default recipe
