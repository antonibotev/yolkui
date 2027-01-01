import type { Recipe } from "../recipe"

/** How the default theme draws Badge. What it does is in components/base/badge.tsx. */
const recipe = {
  "yk-badge": "rounded-md",
  "yk-badge-surface": [
    "font-sans text-caption font-medium",
    // Every badge has a 1px inset ring so the fill keeps an edge on any surface.
    "inset-ring",
  ],
  "yk-badge-icon": "[&>svg:not([class*='size-'])]:size-3 [&>svg:not([class*='size-'])]:[stroke-width:3]",
  "yk-badge-motion": "[:is(a,button)&]:transition-[color,background-color] [:is(a,button)&]:duration-150",
  "yk-badge-tone-neutral": [
    "[--tone-hover:var(--primary-hover)]",
    "[--tone:var(--primary)] [--tone-foreground:var(--primary-foreground)]",
    "[--tone-subtle:var(--secondary)] [--tone-subtle-foreground:var(--secondary-foreground)]",
    "[--tone-dot:var(--muted-foreground)]",
  ],
  "yk-badge-tone-brand": [
    "[--tone-hover:var(--brand-hover)]",
    "[--tone:var(--brand)] [--tone-foreground:var(--brand-foreground)]",
    "[--tone-subtle:var(--brand-subtle)] [--tone-subtle-foreground:var(--brand-subtle-foreground)]",
    "[--tone-dot:var(--brand)]",
  ],
  "yk-badge-tone-accent": [
    "[--tone-hover:var(--accent-primary-hover)]",
    "[--tone:var(--accent-primary)] [--tone-foreground:var(--accent-primary-foreground)]",
    "[--tone-subtle:var(--accent-subtle)] [--tone-subtle-foreground:var(--accent-subtle-foreground)]",
    "[--tone-dot:var(--accent-primary)]",
  ],
  "yk-badge-tone-success": [
    "[--tone-hover:var(--success-hover)]",
    "[--tone:var(--success)] [--tone-foreground:var(--success-foreground)]",
    "[--tone-subtle:var(--success-subtle)] [--tone-subtle-foreground:var(--success-subtle-foreground)]",
    "[--tone-dot:var(--success)]",
  ],
  "yk-badge-tone-info": [
    "[--tone-hover:var(--info-hover)]",
    "[--tone:var(--info)] [--tone-foreground:var(--info-foreground)]",
    "[--tone-subtle:var(--info-subtle)] [--tone-subtle-foreground:var(--info-subtle-foreground)]",
    "[--tone-dot:var(--info)]",
  ],
  "yk-badge-tone-warning": [
    "[--tone-hover:var(--warning-hover)]",
    "[--tone:var(--warning)] [--tone-foreground:var(--warning-foreground)]",
    "[--tone-subtle:var(--warning-subtle)] [--tone-subtle-foreground:var(--warning-subtle-foreground)]",
    "[--tone-dot:var(--warning)]",
  ],
  "yk-badge-tone-destructive": [
    "[--tone-hover:var(--destructive-hover)]",
    "[--tone:var(--destructive)] [--tone-foreground:var(--destructive-foreground)]",
    "[--tone-subtle:var(--destructive-subtle)] [--tone-subtle-foreground:var(--destructive-subtle-foreground)]",
    "[--tone-dot:var(--destructive)]",
  ],
  "yk-badge-emphasis-solid": [
    "bg-(color:--tone) text-(color:--tone-foreground) inset-ring-hairline",
    "[:is(a,button)&]:not-disabled:not-aria-disabled:hover:bg-(color:--tone-hover)",
  ],
  "yk-badge-emphasis-subtle": [
    "bg-(color:--tone-subtle) text-(color:--tone-subtle-foreground)",
    "inset-ring-(color:--tone-subtle-foreground)/7 dark:inset-ring-(color:--tone-subtle-foreground)/10",
    "[:is(a,button)&]:not-disabled:not-aria-disabled:hover:bg-[color-mix(in_oklab,var(--tone-subtle),var(--tone-subtle-foreground)_10%)]",
  ],
  "yk-badge-emphasis-dot": [
    "bg-secondary text-secondary-foreground inset-ring-secondary-foreground/7 dark:inset-ring-secondary-foreground/10",
    "[:is(a,button)&]:not-disabled:not-aria-disabled:hover:bg-[color-mix(in_oklab,var(--secondary),var(--secondary-foreground)_10%)]",
  ],
  "yk-badge-emphasis-outline": [
    "bg-transparent text-(color:--tone-subtle-foreground)",
    "inset-ring-(color:--tone-subtle-foreground)/20 dark:inset-ring-(color:--tone-subtle-foreground)/25",
    "[:is(a,button)&]:not-disabled:not-aria-disabled:hover:bg-(color:--tone-subtle-foreground)/8",
  ],
  "yk-badge-size-sm": "h-4.5 gap-1.25 px-1.5 has-[>[data-slot=badge-dot],>svg:first-child]:ps-1.25 has-[>svg:last-child]:pe-1.25",
  "yk-badge-size-default": "h-5.5 gap-1.5 px-2 has-[>[data-slot=badge-dot],>svg:first-child]:ps-1.75 has-[>svg:last-child]:pe-1.75",
  "yk-badge-size-count": "h-5 min-w-5 rounded-full px-1.5 font-mono",
  "yk-badge-shape-pill": "rounded-full",
  "yk-badge-dot": "size-1.5 shrink-0 rounded-full bg-(color:--tone-dot)",
} satisfies Recipe

export default recipe
