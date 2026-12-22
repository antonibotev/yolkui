import type { Recipe } from "../recipe"

/** How the default theme draws Avatar. What it does is in components/base/avatar.tsx. */
const recipe = {
  "yk-avatar-size-sm": "size-6 data-[shape=square]:rounded-md",
  "yk-avatar-size-default": "size-8 data-[shape=square]:rounded-lg",
  "yk-avatar-size-lg": "size-10 data-[shape=square]:rounded-xl",
  "yk-avatar-size-xl": "size-12 data-[shape=square]:rounded-xl",
  "yk-avatar-size-2xl": "size-16 data-[shape=square]:rounded-2xl",
  "yk-avatar": "rounded-full",
  "yk-avatar-surface": "in-data-[slot=avatar-group]:ring-2 in-data-[slot=avatar-group]:ring-[var(--avatar-cutout,var(--color-background))]",
  "yk-avatar-image": "rounded-[inherit]",
  "yk-avatar-fallback": "rounded-[inherit] font-sans font-medium",
  "yk-avatar-fallback-surface": [
    "bg-secondary text-secondary-foreground inset-ring inset-ring-secondary-foreground/7 dark:inset-ring-secondary-foreground/10",
    // Type roles: caption 12 at sm and default, body-sm 14 at lg, body 16 at xl,
    // h4 20 at 2xl (kept at medium weight by font-medium above).
    "text-caption group-data-[size=lg]/avatar:text-body-sm group-data-[size=xl]/avatar:text-body group-data-[size=2xl]/avatar:text-h4",
  ],
  "yk-avatar-fallback-motion": "transition-[visibility] duration-0 delay-600",
  "yk-avatar-tone-success": "bg-success text-success-foreground",
  "yk-avatar-tone-warning": "bg-warning text-warning-foreground",
  "yk-avatar-tone-destructive": "bg-destructive text-destructive-foreground",
  "yk-avatar-tone-neutral": "bg-muted-foreground text-background",
  "yk-avatar-badge": "rounded-full",
  "yk-avatar-badge-cutout": "ring-2 ring-[var(--avatar-cutout,var(--color-background))]",
  "yk-avatar-badge-fill": "bg-primary text-primary-foreground",
  "yk-avatar-badge-size": "size-1.5 group-data-[size=default]/avatar:size-2 group-data-[size=lg]/avatar:size-2.5 group-data-[size=xl]/avatar:size-3 group-data-[size=2xl]/avatar:size-4",
  "yk-avatar-badge-icon": "[&>svg]:size-2.5 [&>svg]:[stroke-width:3.6]",
  "yk-avatar-badge-icon-box": "group-data-[size=default]/avatar:has-[svg]:size-3.5 group-data-[size=lg]/avatar:has-[svg]:size-4",
  "yk-avatar-badge-icon-large": "group-data-[size=xl]/avatar:has-[svg]:size-5 group-data-[size=xl]/avatar:[&>svg]:size-3 group-data-[size=xl]/avatar:[&>svg]:[stroke-width:3] group-data-[size=2xl]/avatar:has-[svg]:size-6 group-data-[size=2xl]/avatar:[&>svg]:size-3.5 group-data-[size=2xl]/avatar:[&>svg]:[stroke-width:2.571]",
  "yk-avatar-group": "-space-x-1.5",
  "yk-avatar-group-space": "has-[[data-size=sm]]:-space-x-0.5 has-[[data-size=lg]]:-space-x-2 has-[[data-size=xl]]:-space-x-2.5 has-[[data-size=2xl]]:-space-x-3",
  "yk-avatar-group-count": "size-8 shrink-0 items-center justify-center rounded-full font-mono font-medium",
  "yk-avatar-group-count-surface": [
    "bg-secondary text-secondary-foreground text-caption inset-ring inset-ring-secondary-foreground/7 dark:inset-ring-secondary-foreground/10",
    "ring-2 ring-[var(--avatar-cutout,var(--color-background))]",
    "group-has-[[data-size=sm]]/avatar-group:size-6",
    "group-has-[[data-size=lg]]/avatar-group:size-10 group-has-[[data-size=lg]]/avatar-group:text-body-sm",
    "group-has-[[data-size=xl]]/avatar-group:size-12 group-has-[[data-size=xl]]/avatar-group:text-body",
    "group-has-[[data-size=2xl]]/avatar-group:size-16 group-has-[[data-size=2xl]]/avatar-group:text-h4",
  ],
  "yk-avatar-group-count-icon": "[&>svg:not([class*='size-'])]:size-4 [&>svg:not([class*='size-'])]:[stroke-width:2.25]",
} satisfies Recipe

export default recipe
