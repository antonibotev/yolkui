import type { Recipe } from "../recipe"

/** How the default theme draws Alert Dialog. What it does is in components/base/alert-dialog.tsx. */
const recipe = {
  "yk-alert-dialog-overlay": "bg-black/20 dark:bg-black/70",
  "yk-alert-dialog-overlay-motion": "transition-opacity duration-150 ease-out data-starting-style:opacity-0 data-ending-style:opacity-0",
  "yk-alert-dialog-popup": "w-[calc(100%-2rem)] flex-col gap-4 sm:max-w-md",
  "yk-alert-dialog-popup-surface": [
    "rounded-2xl bg-popover p-6 font-sans text-body-sm text-popover-foreground",
    "shadow-(--dialog-shadow) ring-1 ring-hairline",
    "[--avatar-cutout:var(--color-popover)]",
  ],
  "yk-alert-dialog-popup-behind": "scale-[calc(1-0.1*var(--nested-dialogs,0))]",
  "yk-alert-dialog-popup-motion": "transition-[opacity,scale,translate,filter] duration-150 ease-out",
  "yk-alert-dialog-popup-closed": "data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
  "yk-alert-dialog-popup-nested": "data-nested-dialog-open:brightness-95 dark:data-nested-dialog-open:brightness-75",
  "yk-alert-dialog-widths-start-sm": "max-w-xs sm:max-w-xs",
  "yk-alert-dialog-widths-center-default": "sm:max-w-sm",
  "yk-alert-dialog-widths-center-sm": "max-w-xs sm:max-w-xs",
  "yk-alert-dialog-header": "gap-1",
  "yk-alert-dialog-header-text": "text-balance",
  "yk-alert-dialog-header-space": "has-[>[data-slot=alert-dialog-media]]:gap-x-4",
  "yk-alert-dialog-media-tones-neutral": "bg-secondary text-secondary-foreground [--media-ring:var(--color-secondary-foreground)]",
  "yk-alert-dialog-media-tones-brand": "bg-brand-subtle text-brand-subtle-foreground [--media-ring:var(--color-brand-subtle-foreground)]",
  "yk-alert-dialog-media-tones-accent": "bg-accent-subtle text-accent-subtle-foreground [--media-ring:var(--color-accent-subtle-foreground)]",
  "yk-alert-dialog-media-tones-success": "bg-success-subtle text-success-subtle-foreground [--media-ring:var(--color-success-subtle-foreground)]",
  "yk-alert-dialog-media-tones-info": "bg-info-subtle text-info-subtle-foreground [--media-ring:var(--color-info-subtle-foreground)]",
  "yk-alert-dialog-media-tones-warning": "bg-warning-subtle text-warning-subtle-foreground [--media-ring:var(--color-warning-subtle-foreground)]",
  "yk-alert-dialog-media-tones-destructive": "bg-destructive-subtle text-destructive-subtle-foreground [--media-ring:var(--color-destructive-subtle-foreground)]",
  "yk-alert-dialog-media": "size-10 shrink-0 items-center justify-center overflow-clip rounded-lg",
  "yk-alert-dialog-media-offset": "mb-3",
  "yk-alert-dialog-media-surface": "inset-ring inset-ring-(color:--media-ring)/7 dark:inset-ring-(color:--media-ring)/10",
  "yk-alert-dialog-media-icon": "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25]",
  "yk-alert-dialog-footer": "gap-x-4 gap-y-2",
  "yk-alert-dialog-footer-size": "*:min-w-fit",
  "yk-alert-dialog-footer-space": "gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:gap-4",
  "yk-alert-dialog-title": "text-h6 font-semibold text-popover-foreground",
  "yk-alert-dialog-description": "text-body-sm text-muted-foreground [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground",
} satisfies Recipe

export default recipe
