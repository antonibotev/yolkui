import type { Recipe } from "../recipe"

/** How the default theme draws Input OTP. What it does is in components/base/input-otp.tsx. */
const recipe = {
  "yk-input-otp": "gap-2",
  "yk-input-otp-group": "gap-2",
  "yk-input-otp-slot-size-sm": "size-8",
  "yk-input-otp-slot-size-default": "size-9",
  "yk-input-otp-slot-size-lg": "size-10",
  "yk-input-otp-slot": "rounded-lg bg-soft text-center font-sans text-body font-medium text-foreground tabular-nums shadow-soft",
  "yk-input-otp-slot-hover": "enabled:not-read-only:not-aria-invalid:not-focus-visible:hover:shadow-soft-hover",
  "yk-input-otp-slot-surface": "read-only:bg-muted read-only:shadow-[inset_0_0_0_1px_var(--soft-ring)]",
  "yk-input-otp-separator": "text-muted-foreground",
} satisfies Recipe

export default recipe
