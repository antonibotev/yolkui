import type { Recipe } from "../recipe"

/** How the default theme draws Input. What it does is in components/base/input.tsx. */
const recipe = {
  "yk-input-file-button": "me-1 flex h-[calc(100%-2px)] shrink-0 items-center border-e border-soft-ring font-medium",
  "yk-input-file-button-text": [
    "ps-[calc(--spacing(3)-1px)] pe-3 rounded-s-[calc(var(--radius-lg)-1px)]",
    "in-data-[size=xs]:ps-[calc(--spacing(2.5)-1px)] in-data-[size=xs]:pe-2.5",
    "in-data-[size=lg]:ps-[calc(--spacing(3.5)-1px)] in-data-[size=lg]:pe-3.5",
    "in-data-[shape=pill]:rounded-s-full in-data-[shape=pill]:ps-[calc(--spacing(4)-1px)]",
    "text-soft-foreground/75 dark:text-soft-foreground/85",
  ],
  "yk-input-file-button-interactive": "hover:bg-soft-hover hover:text-soft-foreground active:bg-soft-active active:text-soft-foreground",
  "yk-input-file-drag": "data-[drag=accept]:[&>[aria-hidden]:first-child]:bg-soft-hover data-[drag=accept]:[&>[aria-hidden]:first-child]:text-soft-foreground",
  "yk-input-file-name": "text-foreground",
  "yk-input-file-name-invalid": "text-destructive",
  "yk-input-file-name-empty": "text-muted-foreground",
} satisfies Recipe

export default recipe
