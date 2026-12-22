import type { Recipe } from "../recipe"

/** How the default theme draws Code Block. What it does is in components/base/code-block.tsx. */
const recipe = {
  "yk-code-block": "rounded-lg bg-card font-sans text-code",
  "yk-code-block-surface": "ring-1",
  "yk-code-block-small": "data-[size=sm]:text-caption",
  "yk-code-block-variant-default": "text-card-foreground ring-hairline",
  "yk-code-block-variant-destructive": "text-destructive ring-destructive/30",
  "yk-code-block-variant-destructive-surface": "dark:ring-destructive/40",
  "yk-code-block-header": "h-10 min-w-0 shrink-0 items-center gap-2 px-4 text-muted-foreground",
  "yk-code-block-header-after": "after:h-px after:bg-border",
  "yk-code-block-header-surface": [
    "group-data-[size=sm]/code-block:h-8 group-data-[size=sm]/code-block:px-3",
    "group-data-[variant=destructive]/code-block:text-destructive group-data-[variant=destructive]/code-block:after:bg-destructive/30",
  ],
  "yk-code-block-title": "font-mono text-caption",
  "yk-code-block-title-icon": "[&_svg]:me-2 [&_svg]:inline-block [&_svg]:align-middle [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]",
  "yk-code-block-actions": "-me-2.5 flex shrink-0 items-center gap-1",
  "yk-code-block-actions-offset": "[[data-slot=code-block]>&]:m-0",
  "yk-code-block-actions-surface": "[[data-slot=code-block]>&]:rounded-md [[data-slot=code-block]>&]:bg-card",
  "yk-code-block-copy-button": "text-muted-foreground group-data-[variant=destructive]/code-block:text-destructive",
  "yk-code-block-content": "px-4 py-3 text-start font-mono leading-6",
  "yk-code-block-content-small": "group-data-[size=sm]/code-block:px-3 group-data-[size=sm]/code-block:py-2 group-data-[size=sm]/code-block:leading-5",
  "yk-code-block-content-syntax": "[--shiki-foreground:var(--card-foreground)] [--shiki-token-comment:var(--muted-foreground)] [--shiki-token-constant:var(--info)] [--shiki-token-function:var(--info)] [--shiki-token-keyword:var(--destructive)] [--shiki-token-link:var(--info)] [--shiki-token-parameter:var(--card-foreground)] [--shiki-token-punctuation:var(--card-foreground)] [--shiki-token-string:var(--success)] [--shiki-token-string-expression:var(--success)]",
  "yk-code-block-code": "min-h-lh min-w-max",
  "yk-code-block-line": "-mx-4 block min-h-lh px-4 group-data-[size=sm]/code-block:-mx-3 group-data-[size=sm]/code-block:px-3",
  "yk-code-block-line-numbered": "in-data-numbered:gap-x-4 in-data-numbered:[counter-increment:line]",
  "yk-code-block-line-before": "before:min-w-[2ch] before:text-end before:text-muted-foreground",
  "yk-code-block-line-variant-highlighted": "bg-muted",
  "yk-code-block-line-variant-added": "bg-success-subtle after:text-success-subtle-foreground",
  "yk-code-block-line-variant-removed": "bg-destructive-subtle after:text-destructive-subtle-foreground",
  "yk-code-block-footer": "min-h-10 min-w-0 shrink-0 items-center gap-2 border-t border-border px-4 py-1.5 text-caption text-muted-foreground",
  "yk-code-block-footer-surface": [
    "group-data-[size=sm]/code-block:min-h-8 group-data-[size=sm]/code-block:px-3 group-data-[size=sm]/code-block:py-1",
    "group-data-[variant=destructive]/code-block:border-destructive/30",
  ],
} satisfies Recipe

export default recipe
