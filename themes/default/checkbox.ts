import type { Recipe } from "../recipe"

/** How the default theme draws Checkbox. What it does is in components/base/checkbox.tsx. */
const recipe = {
  "yk-checkbox": "size-4 shrink-0 cursor-pointer items-center justify-center rounded-sm",
  "yk-checkbox-surface": [
    // In a FieldLabel, or beside one in a horizontal Field, the box sits on the label's
    // first line (20px line, 16px box).
    "in-data-[slot=field-label]:mt-0.5 [[data-slot=field][data-orientation=horizontal]>&]:mt-0.5",
    "@md/field-group:[[data-slot=field][data-orientation=responsive]:has(>[data-slot=field-content])>&]:mt-0.5",
    // Off: the soft surface. Hover darkens its ring and edge, on the box or its label.
    // The label's hover sits in @media (hover: hover), as Tailwind's own hover: does, so a
    // tap on a phone's label never leaves the control lit.
    "bg-soft shadow-soft text-primary-foreground",
    "not-data-disabled:not-data-readonly:not-data-checked:not-data-indeterminate:hover:shadow-soft-hover",
    "[@media(hover:hover)]:[label:hover>&]:not-data-disabled:not-data-readonly:not-data-checked:not-data-indeterminate:shadow-soft-hover",
    // A label after it (htmlFor) lights it too.
    "[@media(hover:hover)]:has-[~label:hover]:not-data-disabled:not-data-readonly:not-data-checked:not-data-indeterminate:shadow-soft-hover",
    // On (checked or mixed): primary with the soft lift only, and Button's hover and press.
    "data-checked:bg-primary data-indeterminate:bg-primary",
    "data-checked:shadow-[0_1px_3px_0_var(--soft-lift)] data-indeterminate:shadow-[0_1px_3px_0_var(--soft-lift)]",
    "data-checked:not-data-disabled:not-data-readonly:hover:bg-primary-hover data-indeterminate:not-data-disabled:not-data-readonly:hover:bg-primary-hover",
    "[@media(hover:hover)]:[label:hover>&]:data-checked:not-data-disabled:not-data-readonly:bg-primary-hover [@media(hover:hover)]:[label:hover>&]:data-indeterminate:not-data-disabled:not-data-readonly:bg-primary-hover",
    "[@media(hover:hover)]:has-[~label:hover]:data-checked:not-data-disabled:not-data-readonly:bg-primary-hover [@media(hover:hover)]:has-[~label:hover]:data-indeterminate:not-data-disabled:not-data-readonly:bg-primary-hover",
    "data-checked:not-data-disabled:not-data-readonly:active:bg-primary-active data-indeterminate:not-data-disabled:not-data-readonly:active:bg-primary-active",
    // A press inside a hovered label, on the box or its text: one pseudo-class more
    // than the label's hover above, so the press wins over it.
    "[@media(hover:hover)]:[label:hover:active>&]:data-checked:not-data-disabled:not-data-readonly:bg-primary-active [@media(hover:hover)]:[label:hover:active>&]:data-indeterminate:not-data-disabled:not-data-readonly:bg-primary-active",
    "[@media(hover:hover)]:has-[~label:hover:active]:data-checked:not-data-disabled:not-data-readonly:bg-primary-active [@media(hover:hover)]:has-[~label:hover:active]:data-indeterminate:not-data-disabled:not-data-readonly:bg-primary-active",
  ],
  "yk-checkbox-indicator-icon": "size-3",
  "yk-checkbox-group": "gap-3",
} satisfies Recipe

export default recipe
