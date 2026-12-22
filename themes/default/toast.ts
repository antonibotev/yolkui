import type { Recipe } from "../recipe"

/** How the default theme draws Toast. What it does is in components/base/toast.tsx. */
const recipe = {
  "yk-toast-viewport": "sm:w-90",
  "yk-toast": [
    // The surface of our menus and Dialog, rounded as Card (12).
    "rounded-xl bg-popover font-sans text-body-sm text-popover-foreground",
    "shadow-(--popover-shadow) ring-1 ring-hairline",
    // A surface with its own fill sets the avatar cutout (Card's rule).
    "[--avatar-cutout:var(--color-popover)]",
  ],
  "yk-toast-stack": [
    // The stack (Base UI's): behind the newest, each older toast is 10% smaller and
    // peeks 12px past it, as tall as the newest. Under the pointer or with focus
    // inside, the stack opens into a list, 12 apart.
    "[--gap:0.75rem] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))]",
    "[--height:var(--toast-frontmost-height,var(--toast-height))]",
  ],
  "yk-toast-motion": "[transition:transform_500ms_cubic-bezier(0.22,1,0.36,1),opacity_500ms,height_150ms]",
  "yk-toast-closed": [
    // It comes in from the edge it sits at and leaves the same way, or the way it was swiped.
    "data-starting-style:[transform:translateY(calc(var(--toast-dir)*-150%))]",
    "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(calc(var(--toast-dir)*-150%))]",
    "data-ending-style:opacity-0",
    "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
    "data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
    "data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
    "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
  ],
  "yk-toast-content": "gap-3 overflow-hidden p-4",
  "yk-toast-content-space": "has-[[data-slot=toast-close]]:pe-3",
  "yk-toast-content-motion": "transition-opacity duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
  "yk-toast-title": "font-medium",
  "yk-toast-description": "text-muted-foreground [&_a]:underline [&_a]:underline-offset-4",
  "yk-toast-icon-color-success": "text-success-subtle-foreground",
  "yk-toast-icon-color-info": "text-info-subtle-foreground",
  "yk-toast-icon-color-warning": "text-warning-subtle-foreground",
  "yk-toast-icon-color-error": "text-destructive-subtle-foreground",
  "yk-toast-icon-color-loading": "text-muted-foreground",
  "yk-toast-icon": "h-5 shrink-0 items-center [&_svg]:size-4 [&_svg]:[stroke-width:2.25]",
  "yk-toast-spinner": "animate-spin",
  "yk-toast-item-body": "gap-3",
  "yk-toast-item-text": "gap-0.5",
  "yk-toast-item-actions": "gap-1",
} satisfies Recipe

export default recipe
