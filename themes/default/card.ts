import type { Recipe } from "../recipe"

/** How the default theme draws Card. What it does is in components/base/card.tsx. */
const recipe = {
  "yk-card": "gap-(--card-spacing) py-(--card-spacing)",
  "yk-card-values": [
    // Size lives in variables the card sets on itself, and the parts read them.
    // Variables inherit from the nearest card, so a default card nested in an
    // sm one keeps its own sizes (a group-data-[size=sm] selector would match
    // any sm card further up).
    "[--card-spacing:--spacing(4)] [--card-gap-x:--spacing(4)] [--card-gap-y:--spacing(1)]",
    "[--card-title:var(--text-h6)] [--card-title-leading:var(--text-h6--line-height)]",
    "[--card-description:var(--text-body-sm)] [--card-description-leading:var(--text-body-sm--line-height)]",
    "data-[size=sm]:[--card-spacing:--spacing(4)] data-[size=sm]:[--card-gap-x:--spacing(3)] data-[size=sm]:[--card-gap-y:--spacing(0.5)]",
    // The description stays 14 at sm: muted 12px text is hard to read as a
    // sentence, and colour and weight already set it apart from the title.
    "data-[size=sm]:[--card-title:var(--text-body-sm)] data-[size=sm]:[--card-title-leading:var(--text-body-sm--line-height)]",
  ],
  "yk-card-surface": "rounded-xl bg-card font-sans text-body-sm text-card-foreground",
  "yk-card-cutout": "[--avatar-cutout:var(--color-card)]",
  "yk-card-edge": "ring-1 ring-hairline",
  "yk-card-media": "has-[>:is(img,picture,video):first-child]:pt-0 has-[>:is(img,picture,video):last-child]:pb-0",
  "yk-card-header": "gap-x-(--card-gap-x) gap-y-(--card-gap-y) px-(--card-spacing)",
  "yk-card-header-space": "[.border-b]:pb-(--card-spacing)",
  "yk-card-title": "text-(length:--card-title) leading-(--card-title-leading) font-semibold",
  "yk-card-description": "text-(length:--card-description) leading-(--card-description-leading) text-muted-foreground",
  "yk-card-content": "px-(--card-spacing)",
  "yk-card-footer": "gap-2 px-(--card-spacing)",
  "yk-card-footer-space": "[.border-t]:pt-(--card-spacing)",
} satisfies Recipe

export default recipe
