import type { Recipe } from "../recipe"

/** How the default theme draws Textarea. What it does is in components/base/textarea.tsx. */
const recipe = {
  "yk-textarea": "min-h-20 w-full min-w-0 resize-y rounded-lg bg-soft px-3 py-2 shadow-soft",
  "yk-textarea-text": [
    // 16px on phones so iOS Safari does not zoom in on focus; 14px from md up.
    "font-sans text-body text-foreground placeholder:text-muted-foreground md:text-body-sm",
    "not-disabled:not-focus-visible:not-read-only:not-aria-invalid:hover:shadow-soft-hover",
  ],
  "yk-textarea-readonly": "[&[readonly]]:bg-muted [&[readonly]]:shadow-[inset_0_0_0_1px_var(--soft-ring)]",
} satisfies Recipe

export default recipe
