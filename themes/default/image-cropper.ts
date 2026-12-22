import type { Recipe } from "../recipe"

/** How the default theme draws Image Cropper. What it does is in components/base/image-cropper.tsx. */
const recipe = {
  "yk-image-cropper": "gap-3 font-sans text-body-sm text-foreground",
  "yk-image-cropper-viewport": "rounded-lg bg-muted",
  "yk-image-cropper-image": "rounded-[inherit]",
  "yk-image-cropper-shade": "rounded-[inherit]",
  "yk-image-cropper-shade-fill": "shadow-[0_0_0_9999px_rgb(0_0_0/0.5)]",
  "yk-image-cropper-grid": "bg-[linear-gradient(to_right,transparent_calc(100%/3-0.5px),rgb(255_255_255/0.5)_calc(100%/3-0.5px),rgb(255_255_255/0.5)_calc(100%/3+0.5px),transparent_calc(100%/3+0.5px),transparent_calc(200%/3-0.5px),rgb(255_255_255/0.5)_calc(200%/3-0.5px),rgb(255_255_255/0.5)_calc(200%/3+0.5px),transparent_calc(200%/3+0.5px)),linear-gradient(to_bottom,transparent_calc(100%/3-0.5px),rgb(255_255_255/0.5)_calc(100%/3-0.5px),rgb(255_255_255/0.5)_calc(100%/3+0.5px),transparent_calc(100%/3+0.5px),transparent_calc(200%/3-0.5px),rgb(255_255_255/0.5)_calc(200%/3-0.5px),rgb(255_255_255/0.5)_calc(200%/3+0.5px),transparent_calc(200%/3+0.5px))]",
  "yk-image-cropper-handle": "size-6 -translate-1/2",
  "yk-image-cropper-handle-after": [
    // The square is the Slider's knob in another shape: the same fill, lift, top edge and ring.
    "after:size-3 after:rounded-xs after:bg-switch-thumb",
    "after:shadow-[0_var(--handle-lift-y,1px)_var(--handle-lift-blur,3px)_0_var(--handle-lift,var(--soft-lift)),inset_0_var(--soft-edge-offset)_0_0_var(--switch-thumb-edge),inset_0_0_0_1px_var(--switch-thumb-ring)]",
  ],
  "yk-image-cropper-handle-hover": "hover:[--handle-lift-blur:6px] hover:[--handle-lift-y:2px] hover:[--handle-lift:color-mix(in_oklab,var(--foreground)_14%,transparent)] hover:[--switch-thumb-ring:color-mix(in_oklab,var(--foreground)_32%,transparent)]",
  "yk-image-cropper-handle-hover-dark": "dark:hover:[--handle-lift:color-mix(in_oklab,var(--color-black)_45%,transparent)] dark:hover:[--switch-thumb-edge:color-mix(in_oklab,var(--foreground)_26%,transparent)] dark:hover:[--switch-thumb-ring:color-mix(in_oklab,var(--foreground)_26%,transparent)]",
} satisfies Recipe

export default recipe
