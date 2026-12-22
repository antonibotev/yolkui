import type { Recipe } from "../recipe"

/** How the default theme draws Progress. What it does is in components/base/progress.tsx. */
const recipe = {
  "yk-progress-tone-neutral": "[--progress-fill:var(--color-primary)]",
  "yk-progress-tone-accent": "[--progress-fill:color-mix(in_oklab,var(--color-accent-primary),var(--color-accent-subtle-foreground)_30%)]",
  "yk-progress-tone-success": "[--progress-fill:var(--color-success)]",
  "yk-progress-tone-info": "[--progress-fill:var(--color-info)]",
  "yk-progress-tone-warning": "[--progress-fill:color-mix(in_oklab,var(--color-warning),var(--color-warning-subtle-foreground)_30%)]",
  "yk-progress-tone-destructive": "[--progress-fill:var(--color-destructive)]",
  "yk-progress": "gap-x-3 gap-y-2",
  "yk-progress-track": "h-1 w-full basis-full items-center overflow-hidden rounded-full bg-muted",
  "yk-progress-indicator": "bg-(color:--progress-fill)",
  "yk-progress-indicator-motion": "transition-[width] duration-300 ease-out",
  "yk-progress-indicator-indeterminate": "data-indeterminate:w-1/3 data-indeterminate:rounded-full",
  "yk-progress-indicator-indeterminate-motion": "data-indeterminate:animate-[yolk-progress-indeterminate_1.5s_ease-in-out_infinite] rtl:[--progress-direction:-1]",
  "yk-progress-label": [
    // Our type roles, one utility each, as every component (Label is text-label).
    "text-label text-foreground",
    // A failed task says so in its label's colour too; the
    // words still carry it, colour is never the only sign.
    "group-data-[tone=destructive]/progress:text-destructive-subtle-foreground",
  ],
  "yk-progress-value": "font-mono text-body-sm text-muted-foreground",
} satisfies Recipe

export default recipe
