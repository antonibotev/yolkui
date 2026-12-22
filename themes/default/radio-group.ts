import type { Recipe } from "../recipe"

/** How the default theme draws Radio Group. What it does is in components/base/radio-group.tsx. */
const recipe = {
  "yk-radio-group-radio": "size-4 shrink-0 cursor-pointer items-center justify-center rounded-full",
  "yk-radio-group-radio-after": "after:rounded-full",
  "yk-radio-group-radio-surface": [
    // In a FieldLabel, or beside one in a horizontal Field, the circle sits on the label's
    // first line (20px line, 16px circle).
    "in-data-[slot=field-label]:mt-0.5 [[data-slot=field][data-orientation=horizontal]>&]:mt-0.5",
    "@md/field-group:[[data-slot=field][data-orientation=responsive]:has(>[data-slot=field-content])>&]:mt-0.5",
    // Off: the soft surface. Hover darkens its ring and edge, on the circle or its label.
    // The label's hover sits in @media (hover: hover), as Tailwind's own hover: does, so a
    // tap on a phone's label never leaves the control lit.
    "bg-soft shadow-soft text-primary-foreground",
    "not-data-disabled:not-data-readonly:not-data-checked:hover:shadow-soft-hover",
    "[@media(hover:hover)]:[label:hover>&]:not-data-disabled:not-data-readonly:not-data-checked:shadow-soft-hover",
    // A label after it (htmlFor) lights it too.
    "[@media(hover:hover)]:has-[~label:hover]:not-data-disabled:not-data-readonly:not-data-checked:shadow-soft-hover",
    // On: primary with the soft lift only, and Button's hover and press.
    "data-checked:bg-primary data-checked:shadow-[0_1px_3px_0_var(--soft-lift)]",
    "data-checked:not-data-disabled:not-data-readonly:hover:bg-primary-hover [@media(hover:hover)]:[label:hover>&]:data-checked:not-data-disabled:not-data-readonly:bg-primary-hover",
    "[@media(hover:hover)]:has-[~label:hover]:data-checked:not-data-disabled:not-data-readonly:bg-primary-hover",
    "data-checked:not-data-disabled:not-data-readonly:active:bg-primary-active",
    // A press inside a hovered label, on the circle or its text: one pseudo-class more
    // than the label's hover above, so the press wins over it.
    "[@media(hover:hover)]:[label:hover:active>&]:data-checked:not-data-disabled:not-data-readonly:bg-primary-active",
    "[@media(hover:hover)]:has-[~label:hover:active]:data-checked:not-data-disabled:not-data-readonly:bg-primary-active",
  ],
  "yk-radio-group": "gap-3",
  "yk-radio-group-in-control": "has-[[data-slot=field-description]]:gap-4",
  "yk-radio-group-horizontal": "data-[orientation=horizontal]:gap-x-6",
  "yk-radio-group-indicator": "size-1.5 rounded-full bg-current",
} satisfies Recipe

export default recipe
