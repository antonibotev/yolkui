import type { Recipe } from "../recipe"

/** How the default theme draws Toolbar. What it does is in components/base/toolbar.tsx. */
const recipe = {
  "yk-toolbar": "gap-1",
  "yk-toolbar-separator-length": "[--toolbar-separator-length:--spacing(5)] data-[size=xs]:[--toolbar-separator-length:--spacing(4)] data-[size=sm]:[--toolbar-separator-length:--spacing(4)]",
  "yk-toolbar-variant-ghost": "[--toolbar-separator:var(--border)]",
  "yk-toolbar-variant-outline": "rounded-xl bg-outline-fill p-1 inset-ring inset-ring-outline-border [--toolbar-separator:var(--outline-border)]",
  "yk-toolbar-variant-soft": [
    "rounded-xl bg-soft p-1 shadow-soft [--toolbar-separator:var(--border)]",
    "dark:[--accent:var(--soft-hover)] dark:[--accent-active:var(--soft-active)]",
    "dark:[--secondary-active:var(--soft-active)] dark:[--toggle-active:color-mix(in_oklab,var(--soft-active)_88%,var(--foreground))]",
    "dark:[--toolbar-separator:var(--soft-active)]",
  ],
  "yk-toolbar-scroller": "-m-1 w-fit p-1",
  "yk-toolbar-scroller-horizontal": "data-[orientation=horizontal]:max-w-[calc(100%+--spacing(2))]",
  "yk-toolbar-scroller-vertical": "data-[orientation=vertical]:max-h-[calc(100%+--spacing(2))]",
  "yk-toolbar-button": "text-muted-foreground dark:text-muted-foreground",
  "yk-toolbar-link": "text-muted-foreground dark:text-muted-foreground",
  "yk-toolbar-group": "gap-1",
  "yk-toolbar-separator": "bg-(--toolbar-separator)",
  "yk-toolbar-separator-vertical": "aria-[orientation=vertical]:mx-1 aria-[orientation=vertical]:h-(--toolbar-separator-length) aria-[orientation=vertical]:w-px",
  "yk-toolbar-separator-horizontal": "aria-[orientation=horizontal]:my-1 aria-[orientation=horizontal]:h-px",
} satisfies Recipe

export default recipe
