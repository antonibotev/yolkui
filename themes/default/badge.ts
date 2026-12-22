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
    "[--tone-hover:var(--color-primary-hover)]",
    "[--tone:var(--color-primary)] [--tone-foreground:var(--color-primary-foreground)]",
    "[--tone-subtle:var(--color-secondary)] [--tone-subtle-foreground:var(--color-secondary-foreground)]",
    "[--tone-dot:var(--color-muted-foreground)]",
  ],
  "yk-badge-tone-brand": [
    "[--tone-hover:var(--color-brand-hover)]",
    "[--tone:var(--color-brand)] [--tone-foreground:var(--color-brand-foreground)]",
    "[--tone-subtle:var(--color-brand-subtle)] [--tone-subtle-foreground:var(--color-brand-subtle-foreground)]",
    "[--tone-dot:var(--color-brand)]",
  ],
  "yk-badge-tone-accent": [
    "[--tone-hover:var(--color-accent-primary-hover)]",
    "[--tone:var(--color-accent-primary)] [--tone-foreground:var(--color-accent-primary-foreground)]",
    "[--tone-subtle:var(--color-accent-subtle)] [--tone-subtle-foreground:var(--color-accent-subtle-foreground)]",
    "[--tone-dot:var(--color-accent-primary)]",
  ],
  "yk-badge-tone-success": [
    "[--tone-hover:var(--color-success-hover)]",
    "[--tone:var(--color-success)] [--tone-foreground:var(--color-success-foreground)]",
    "[--tone-subtle:var(--color-success-subtle)] [--tone-subtle-foreground:var(--color-success-subtle-foreground)]",
    "[--tone-dot:var(--color-success)]",
  ],
  "yk-badge-tone-info": [
    "[--tone-hover:var(--color-info-hover)]",
    "[--tone:var(--color-info)] [--tone-foreground:var(--color-info-foreground)]",
    "[--tone-subtle:var(--color-info-subtle)] [--tone-subtle-foreground:var(--color-info-subtle-foreground)]",
    "[--tone-dot:var(--color-info)]",
  ],
  "yk-badge-tone-warning": [
    "[--tone-hover:var(--color-warning-hover)]",
    "[--tone:var(--color-warning)] [--tone-foreground:var(--color-warning-foreground)]",
    "[--tone-subtle:var(--color-warning-subtle)] [--tone-subtle-foreground:var(--color-warning-subtle-foreground)]",
    "[--tone-dot:var(--color-warning)]",
  ],
  "yk-badge-tone-destructive": [
    "[--tone-hover:var(--color-destructive-hover)]",
    "[--tone:var(--color-destructive)] [--tone-foreground:var(--color-destructive-foreground)]",
    "[--tone-subtle:var(--color-destructive-subtle)] [--tone-subtle-foreground:var(--color-destructive-subtle-foreground)]",
    "[--tone-dot:var(--color-destructive)]",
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
    "[:is(a,button)&]:not-disabled:not-aria-disabled:hover:bg-[color-mix(in_oklab,var(--color-secondary),var(--color-secondary-foreground)_10%)]",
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
