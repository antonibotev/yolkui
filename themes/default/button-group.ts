import type { Recipe } from "../recipe"

/** How the default theme draws Button Group. What it does is in components/base/button-group.tsx. */
const recipe = {
  "yk-button-group": "has-[>[data-slot=button-group]]:gap-2",
  "yk-button-group-radius": "has-[>[data-variant$=soft]]:rounded-lg",
  "yk-button-group-surface": [
    // Soft xs buttons round to 6, so the shared ring follows them.
    "has-[>[data-variant$=soft][data-shape=default]:is([data-size=xs],[data-size=icon-xs])]:rounded-md",
    // A pill field or button rounds the group fully, so the shared ring and lift
    // follow the curve. The [data-slot] outweighs rounded-lg above.
    "[&[data-slot]:has(>[data-shape=pill])]:rounded-full",
    "has-[>[data-variant$=soft]]:shadow-[0_1px_3px_0_var(--soft-lift)]",
  ],
  "yk-button-group-after": "has-[>[data-variant$=soft]]:after:rounded-[inherit]",
  "yk-button-group-after-ring": [
    "has-[>[data-variant=soft]]:after:shadow-[inset_0_var(--soft-edge-offset)_0_0_var(--soft-edge),inset_0_0_0_1px_var(--soft-ring)]",
    "has-[>[data-variant=accent-soft]]:after:shadow-[inset_0_var(--soft-edge-offset)_0_0_var(--accent-soft-edge),inset_0_0_0_1px_var(--accent-soft-ring)]",
    "has-[>[data-variant=brand-soft]]:after:shadow-[inset_0_var(--soft-edge-offset)_0_0_var(--brand-soft-edge),inset_0_0_0_1px_var(--brand-soft-ring)]",
  ],
  "yk-button-group-separator": "bg-border",
  "yk-button-group-separator-surface": [
    "[[data-variant=default]+&]:bg-primary-separator",
    "[[data-variant=secondary]+&]:bg-secondary-separator",
    "[[data-variant=destructive]+&]:bg-destructive-separator",
    "[[data-variant^=accent]+&]:bg-accent-primary [[data-variant^=accent]+&]:inset-ring [[data-variant^=accent]+&]:inset-ring-accent-primary-separator",
    "[[data-variant^=brand]+&]:bg-brand [[data-variant^=brand]+&]:inset-ring [[data-variant^=brand]+&]:inset-ring-brand-separator",
    "[[data-variant=soft]+&]:bg-soft [[data-variant=soft]+&]:inset-ring [[data-variant=soft]+&]:inset-ring-soft-ring",
  ],
  "yk-button-group-separator-after-field": "[&:is(:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+input[aria-hidden=true]+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+[data-base-ui-focus-guard]+*+[data-base-ui-focus-guard]+input[aria-hidden=true]+*)]:bg-transparent",
  "yk-button-group-separator-before-field": [
    "[&:is(:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+input[aria-hidden=true]+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+[data-base-ui-focus-guard]+*+[data-base-ui-focus-guard]+input[aria-hidden=true]+*)]:inset-ring [&:is(:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+input[aria-hidden=true]+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+[data-base-ui-focus-guard]+*+[data-base-ui-focus-guard]+input[aria-hidden=true]+*)]:inset-ring-soft-ring",
    // While the field draws its own ring (hover, invalid), that ring is the seam: the
    // separator drops its line, or the two would draw on top of each other.
    "[&:is(:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]):hover:not(:has([readonly]))+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]):hover:not(:has([readonly]))+input[aria-hidden=true]+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]):hover:not(:has([readonly]))+[data-base-ui-focus-guard]+*+[data-base-ui-focus-guard]+input[aria-hidden=true]+*)]:inset-ring-0",
  ],
  "yk-button-group-separator-colored": [
    "[&[data-slot]:has(+:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]))]:bg-transparent [&[data-slot]:has(+:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]))]:inset-ring [&[data-slot]:has(+:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]))]:inset-ring-soft-ring",
    // Ghost and link have no fill to sit on, so theirs is translucent and adapts
    // to whatever surface the group is on.
    "[[data-variant=ghost]+&]:bg-foreground/10 [[data-variant=link]+&]:bg-foreground/10",
  ],
  "yk-button-group-separator-orientation-vertical": "w-px",
  "yk-button-group-separator-orientation-horizontal": "h-px",
  "yk-button-group-text": "rounded-lg border bg-muted px-3 font-mono text-caption whitespace-nowrap text-muted-foreground",
} satisfies Recipe

export default recipe
