import type { Recipe } from "../recipe"

/** How the default theme draws Button. What the button does is in components/base/button.tsx. */
const recipe = {
  "yk-button": [
    "font-sans text-label whitespace-nowrap",
    // transition-colors minus outline-color: the focus outline appears at once, as on
    // Input; fading it in hid where focus had gone for 150ms.
    "transition-[color,background-color,border-color,text-decoration-color,fill,stroke] duration-150",
    // Icons never scale with the button: 16px at every size but xs, only the hit area
    // grows. That also shrinks an icon library's 24px default. An icon that sets its
    // own size-* keeps it: a size asked for on purpose is never overridden.
    "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] [&_svg]:shrink-0 [&_svg]:pointer-events-none",
  ],
  // No invalid ring: a 1px red line on near-black (or near-white in dark) barely
  // shows, so invalid relies on the red focus outline and the FieldError.
  "yk-button-variant-default": [
    "aria-expanded:bg-primary-hover aria-expanded:text-primary-foreground bg-primary not-aria-disabled:hover:bg-primary-hover not-aria-disabled:active:bg-primary-active aria-invalid:inset-ring-0",
    "text-primary-foreground/85 not-aria-disabled:hover:text-primary-foreground not-aria-disabled:active:text-primary-foreground focus-visible:text-primary-foreground aria-disabled:text-primary-foreground",
  ],
  "yk-button-variant-secondary": [
    "aria-expanded:bg-secondary-hover aria-expanded:text-secondary-foreground bg-secondary not-aria-disabled:hover:bg-secondary-hover not-aria-disabled:active:bg-secondary-active",
    "text-secondary-foreground/75 dark:text-secondary-foreground/85 not-aria-disabled:hover:text-secondary-foreground not-aria-disabled:active:text-secondary-foreground focus-visible:text-secondary-foreground aria-disabled:text-secondary-foreground",
  ],
  "yk-button-variant-outline": [
    // Invalid recolours the border it already has instead of adding a ring inside it.
    "aria-expanded:bg-accent aria-expanded:text-foreground border border-outline-border bg-outline-fill not-aria-disabled:hover:bg-accent not-aria-disabled:active:bg-outline-fill-active aria-invalid:border-destructive aria-invalid:inset-ring-0",
    // Its own fill tokens (--outline-fill*): light is the page with --accent's hover,
    // dark no fill at rest (it shows the card or page under it) with secondary's
    // hover and press. It does not follow --soft. Edge --outline-border: gray-200 · 800/700.
    "text-foreground/75 dark:text-foreground/85 not-aria-disabled:hover:text-foreground not-aria-disabled:active:text-foreground focus-visible:text-foreground aria-disabled:text-foreground",
  ],
  "yk-button-variant-soft": [
    "aria-expanded:bg-soft-hover aria-expanded:text-soft-foreground bg-soft shadow-soft not-aria-disabled:hover:bg-soft-hover not-aria-disabled:active:bg-soft-active",
    "text-soft-foreground/75 dark:text-soft-foreground/85 not-aria-disabled:hover:text-soft-foreground not-aria-disabled:active:text-soft-foreground focus-visible:text-soft-foreground aria-disabled:text-soft-foreground",
  ],
  "yk-button-variant-ghost": [
    "not-aria-disabled:hover:bg-accent not-aria-disabled:active:bg-accent-active aria-expanded:bg-accent aria-expanded:text-foreground",
    "text-foreground/75 dark:text-foreground/85 not-aria-disabled:hover:text-foreground not-aria-disabled:active:text-foreground focus-visible:text-foreground aria-disabled:text-foreground",
  ],
  "yk-button-variant-destructive": [
    "aria-expanded:bg-destructive-hover aria-expanded:text-destructive-foreground bg-destructive not-aria-disabled:hover:bg-destructive-hover not-aria-disabled:active:bg-destructive-active focus-visible:outline-destructive",
    "text-destructive-foreground/90 not-aria-disabled:hover:text-destructive-foreground not-aria-disabled:active:text-destructive-foreground focus-visible:text-destructive-foreground aria-disabled:text-destructive-foreground",
  ],
  "yk-button-variant-accent": [
    "aria-expanded:bg-accent-primary-hover aria-expanded:text-accent-primary-foreground bg-accent-primary not-aria-disabled:hover:bg-accent-primary-hover not-aria-disabled:active:bg-accent-primary-active focus-visible:outline-accent-primary",
    "text-accent-primary-foreground/85 dark:text-accent-primary-foreground/95 not-aria-disabled:hover:text-accent-primary-foreground not-aria-disabled:active:text-accent-primary-foreground focus-visible:text-accent-primary-foreground aria-disabled:text-accent-primary-foreground",
  ],
  // The soft pair keeps the solid fill and adds soft's ring, edge and lift:
  // a dark outline on light, a light one on dark. Each has its own ring tokens.
  "yk-button-variant-accent-soft": [
    "aria-expanded:bg-accent-primary-hover aria-expanded:text-accent-primary-foreground bg-accent-primary shadow-accent-soft not-aria-disabled:hover:bg-accent-primary-hover not-aria-disabled:active:bg-accent-primary-active focus-visible:outline-accent-primary",
    "text-accent-primary-foreground/85 dark:text-accent-primary-foreground/95 not-aria-disabled:hover:text-accent-primary-foreground not-aria-disabled:active:text-accent-primary-foreground focus-visible:text-accent-primary-foreground aria-disabled:text-accent-primary-foreground",
  ],
  // Dark text on amber in both modes, so it fades to 75% in both.
  "yk-button-variant-brand": [
    "aria-expanded:bg-brand-hover aria-expanded:text-brand-foreground bg-brand not-aria-disabled:hover:bg-brand-hover not-aria-disabled:active:bg-brand-active",
    "text-brand-foreground/75 not-aria-disabled:hover:text-brand-foreground not-aria-disabled:active:text-brand-foreground focus-visible:text-brand-foreground aria-disabled:text-brand-foreground",
  ],
  "yk-button-variant-brand-soft": [
    "aria-expanded:bg-brand-hover aria-expanded:text-brand-foreground bg-brand shadow-brand-soft not-aria-disabled:hover:bg-brand-hover not-aria-disabled:active:bg-brand-active",
    "text-brand-foreground/75 not-aria-disabled:hover:text-brand-foreground not-aria-disabled:active:text-brand-foreground focus-visible:text-brand-foreground aria-disabled:text-brand-foreground",
  ],
  "yk-button-variant-link": [
    "underline underline-offset-4 not-aria-disabled:hover:no-underline",
    "text-foreground/75 dark:text-foreground/85 not-aria-disabled:hover:text-foreground not-aria-disabled:active:text-foreground focus-visible:text-foreground aria-disabled:text-foreground",
  ],
  // The padding shrinks on whichever side holds an icon — an icon reads
  // lighter than a text block, so equal padding looks unbalanced.
  // xs and sm take a 14px icon: a 16px glyph reads heavy beside a small label
  // (xs's 12px, sm's 14px). sm keeps its 14px label, gets 6 between the icon
  // and the text and 14 · 10 at the ends, so the smaller glyph sits apart from
  // the word and the label has room.
  // While loading the overlay is the last child, so a trailing icon is the svg
  // right before it.
  "yk-button-size-xs": "h-7 gap-1 text-label-sm [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571] px-2.5 has-[>svg:first-child]:ps-2 has-[>svg:last-child,>svg+[data-slot=spinner-overlay]:last-child]:pe-2",
  "yk-button-size-sm": "h-8 gap-1.5 [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571] px-3.5 has-[>svg:first-child]:ps-2.5 has-[>svg:last-child,>svg+[data-slot=spinner-overlay]:last-child]:pe-2.5",
  "yk-button-size-default": "h-9 gap-2 px-4 has-[>svg:first-child]:ps-3 has-[>svg:last-child,>svg+[data-slot=spinner-overlay]:last-child]:pe-3",
  "yk-button-size-lg": "h-10 gap-2.5 px-6 has-[>svg:first-child]:ps-4 has-[>svg:last-child,>svg+[data-slot=spinner-overlay]:last-child]:pe-4",
  "yk-button-size-icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]",
  "yk-button-size-icon-sm": "size-8 [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]",
  "yk-button-size-icon": "size-9",
  "yk-button-size-icon-lg": "size-10",
  "yk-button-shape-default": "rounded-lg",
  "yk-button-shape-pill": "rounded-full",
  "yk-button-shape-default-size-xs": "rounded-md",
} satisfies Recipe

export default recipe
