import type { Recipe } from "../recipe"

/** How the default theme draws Meter. What it does is in components/base/meter.tsx. */
const recipe = {
  "yk-meter-tone-neutral": "[--meter-fill:var(--color-primary)]",
  "yk-meter-tone-accent": "[--meter-fill:color-mix(in_oklab,var(--color-accent-primary),var(--color-accent-subtle-foreground)_30%)]",
  "yk-meter-tone-success": "[--meter-fill:var(--color-success)]",
  "yk-meter-tone-info": "[--meter-fill:var(--color-info)]",
  "yk-meter-tone-warning": "[--meter-fill:color-mix(in_oklab,var(--color-warning),var(--color-warning-subtle-foreground)_30%)]",
  "yk-meter-tone-destructive": "[--meter-fill:var(--color-destructive)]",
  "yk-meter": "gap-x-3 gap-y-2",
  "yk-meter-track": "h-1 w-full basis-full items-center overflow-hidden rounded-full bg-muted",
  "yk-meter-indicator": "bg-(color:--meter-fill)",
  "yk-meter-indicator-motion": "transition-[width] duration-300 ease-out",
  "yk-meter-label": "text-label text-foreground",
  "yk-meter-value": "font-mono text-body-sm text-muted-foreground",
} satisfies Recipe

export default recipe
