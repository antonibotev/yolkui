import type { Recipe } from "../recipe"

/** How the default theme draws Alert. What it does is in components/base/alert.tsx. */
const recipe = {
  "yk-alert-tint-neutral": "[--alert-tint:var(--color-foreground)]",
  "yk-alert-tint-info": "[--alert-tint:var(--color-info-subtle-foreground)]",
  "yk-alert-tint-success": "[--alert-tint:var(--color-success-subtle-foreground)]",
  "yk-alert-tint-warning": "[--alert-tint:var(--color-warning-subtle-foreground)]",
  "yk-alert-tint-destructive": "[--alert-tint:var(--color-destructive-subtle-foreground)]",
  "yk-alert-plain": "bg-card text-(color:--alert-tint) ring-1 ring-hairline [--avatar-cutout:var(--color-card)]",
  "yk-alert-subtle-neutral": "bg-muted text-foreground inset-ring inset-ring-hairline [--avatar-cutout:var(--color-muted)]",
  "yk-alert-subtle-info": "bg-info-subtle text-info-subtle-foreground inset-ring inset-ring-current/14 dark:inset-ring-current/16 [--avatar-cutout:var(--color-info-subtle)]",
  "yk-alert-subtle-success": "bg-success-subtle text-success-subtle-foreground inset-ring inset-ring-current/14 dark:inset-ring-current/16 [--avatar-cutout:var(--color-success-subtle)]",
  "yk-alert-subtle-warning": "bg-warning-subtle text-warning-subtle-foreground inset-ring inset-ring-current/14 dark:inset-ring-current/16 [--avatar-cutout:var(--color-warning-subtle)]",
  "yk-alert-subtle-destructive": "bg-destructive-subtle text-destructive-subtle-foreground inset-ring inset-ring-current/14 dark:inset-ring-current/16 [--avatar-cutout:var(--color-destructive-subtle)]",
  "yk-alert-subtle-action": [
    "[&>[data-slot=alert-action]]:[--secondary:color-mix(in_oklab,var(--alert-tint)_14%,transparent)]",
    "[&>[data-slot=alert-action]]:[--secondary-hover:color-mix(in_oklab,var(--alert-tint)_20%,transparent)]",
    "[&>[data-slot=alert-action]]:[--secondary-active:color-mix(in_oklab,var(--alert-tint)_26%,transparent)]",
    "[&>[data-slot=alert-action]]:[--accent:color-mix(in_oklab,var(--alert-tint)_10%,transparent)]",
    "[&>[data-slot=alert-action]]:[--accent-active:color-mix(in_oklab,var(--alert-tint)_16%,transparent)]",
    "[&>[data-slot=alert-close]]:[--accent:color-mix(in_oklab,var(--alert-tint)_10%,transparent)]",
    "[&>[data-slot=alert-close]]:[--accent-active:color-mix(in_oklab,var(--alert-tint)_16%,transparent)]",
  ],
  "yk-alert-tone-glyph": "size-4",
  "yk-alert": "rounded-lg px-4 py-3 has-[>[data-slot=alert-action]]:not-has-[>[data-slot=alert-close]]:pe-3 has-[>[data-slot=alert-close]]:pe-1.5",
  "yk-alert-text": "font-sans text-body-sm",
  "yk-alert-icon": "[&>svg]:me-3 [&>svg]:mt-0.5 [&>svg]:shrink-0 [&>svg:not([class*='size-'])]:size-4 [&>svg:not([class*='size-'])]:[stroke-width:2.25]",
  "yk-alert-icon-box": "me-3 flex h-5 items-center [&>svg]:shrink-0 [&>svg:not([class*='size-'])]:size-4 [&>svg:not([class*='size-'])]:[stroke-width:2.25]",
  "yk-alert-link": "[&_a]:rounded-xs [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:decoration-2",
  "yk-alert-title": "font-medium",
  "yk-alert-description": "text-pretty [[data-slot=alert-title]~&]:mt-0.5 group-data-[tone=neutral]/alert:text-muted-foreground",
  "yk-alert-description-content": "[&_ul]:ps-5 [&_ol]:list-decimal [&_ol]:ps-5 [&_li]:mt-0.5 [&_p:not(:first-child)]:mt-1",
  "yk-alert-action": "gap-2",
  "yk-alert-action-inline": "group-data-[layout=inline]/alert:ms-3",
  "yk-alert-action-stacked": "group-data-[layout=stacked]/alert:mt-2.5",
  "yk-alert-action-auto": "group-data-[layout=auto]/alert:mt-2.5",
  "yk-alert-action-auto-wide": "group-data-[layout=auto]/alert:@sm/alert:ms-3 group-data-[layout=auto]/alert:@sm/alert:mt-0",
  "yk-alert-close": "-my-1.5 ms-3 shrink-0 group-data-[emphasis=subtle]/alert:text-inherit!",
  "yk-alert-close-after-action": "group-[[data-layout=inline]:has(>[data-slot=alert-action])]/alert:ms-1 group-[[data-layout=inline]:has(>[data-slot=alert-action])]/alert:me-1.5 group-[[data-layout=inline]:has(>[data-slot=alert-action])]/alert:row-end-3 group-[[data-layout=inline]:has(>[data-slot=alert-action])]/alert:my-0",
  "yk-alert-close-after-action-wide": "group-[[data-layout=auto]:has(>[data-slot=alert-action])]/alert:@sm/alert:ms-1 group-[[data-layout=auto]:has(>[data-slot=alert-action])]/alert:@sm/alert:me-1.5 group-[[data-layout=auto]:has(>[data-slot=alert-action])]/alert:@sm/alert:row-end-3 group-[[data-layout=auto]:has(>[data-slot=alert-action])]/alert:@sm/alert:my-0",
} satisfies Recipe

export default recipe
