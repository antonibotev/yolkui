import type { Recipe } from "../recipe"

/** How the default theme draws Field. What it does is in components/base/field.tsx. */
const recipe = {
  "yk-field-orientation-horizontal": "gap-2",
  "yk-field-orientation-responsive": "@md/field-group:gap-2",
  "yk-field": "gap-1.5 has-[>[data-slot=radio-group]]:gap-3",
  "yk-field-content": "gap-1.5",
  "yk-field-group": "gap-6",
  "yk-field-title": "gap-2 font-sans text-label font-medium text-foreground",
  "yk-field-separator": "h-5 items-center font-sans text-caption text-muted-foreground",
  "yk-field-separator-line": "h-px bg-border",
  "yk-field-separator-content": "bg-(--avatar-cutout,var(--background)) px-2",
  "yk-field-label": "font-sans text-label text-foreground",
  "yk-field-label-space": "has-[>:is([data-slot=checkbox],[data-slot=radio-group-item],[data-slot=switch])]:gap-2",
  "yk-field-beside-checkbox": [
    "[:is([data-slot=field],[data-slot=field-item]):has(>[data-slot=field-label]>:is([data-slot=checkbox],[data-slot=radio-group-item]))>&]:ps-6",
    "[[data-slot=field]:has(>[data-slot=field-label]>[data-slot=switch])>&]:ps-12",
    "[[data-slot=field]:has(>[data-slot=field-label]>[data-slot=switch][data-size=sm])>&]:ps-10",
  ],
  "yk-field-description": "font-sans text-caption text-muted-foreground",
  "yk-field-error-list": "ms-4 flex list-disc flex-col gap-1",
  "yk-field-text": "gap-1.5 font-sans text-caption text-destructive",
  "yk-field-error-content": "[&_ul]:ms-4 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-1",
  // A pixel down, so the 14px mark is centred on the first 16px line.
  "yk-field-error-icon": "mt-px size-3.5",
  "yk-field-item": "gap-1.5",
  "yk-field-set": "m-0 flex min-w-0 flex-col gap-3 border-0 p-0",
  "yk-field-legend": "font-sans text-label font-semibold text-foreground data-[variant=label]:font-medium",
} satisfies Recipe

export default recipe
