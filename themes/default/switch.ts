import type { Recipe } from "../recipe"

/** How the default theme draws Switch. What it does is in components/base/switch.tsx. */
const recipe = {
  "yk-switch": "h-5 w-10 shrink-0 cursor-pointer items-center rounded-full",
  "yk-switch-small": "data-[size=sm]:h-4 data-[size=sm]:w-8",
  "yk-switch-surface": [
    // In a FieldLabel, or beside one in a horizontal Field, the switch sits on the label's
    // first line: the 20px track is the line's height; the 16px one moves down 2px.
    "data-[size=sm]:in-data-[slot=field-label]:mt-0.5 data-[size=sm]:[[data-slot=field][data-orientation=horizontal]>&]:mt-0.5",
    // The colours the thumb and track read, so hover and press move both at once.
    "[--switch-on:var(--primary)] [--track-ring:var(--switch-ring)] [--thumb-ring:var(--switch-thumb-ring)] [--thumb-edge:var(--switch-thumb-edge)]",
    // Hover and press darken the track a step each, off and on alike, on the switch
    // or its label; the thumb stays as it is. --switch-off is the off track's fill.
    // The label's hover sits in @media (hover: hover), as Tailwind's own hover: does, so a
    // tap on a phone's label never leaves the control lit.
    "[--switch-off:var(--switch-track)]",
    "not-data-disabled:not-data-readonly:hover:[--switch-off:var(--switch-track-hover)] [@media(hover:hover)]:[label:hover>&]:not-data-disabled:not-data-readonly:[--switch-off:var(--switch-track-hover)] [@media(hover:hover)]:has-[~label:hover]:not-data-disabled:not-data-readonly:[--switch-off:var(--switch-track-hover)]",
    "not-data-disabled:not-data-readonly:hover:[--switch-on:var(--switch-on-hover)] [@media(hover:hover)]:[label:hover>&]:not-data-disabled:not-data-readonly:[--switch-on:var(--switch-on-hover)] [@media(hover:hover)]:has-[~label:hover]:not-data-disabled:not-data-readonly:[--switch-on:var(--switch-on-hover)]",
    "not-data-disabled:not-data-readonly:active:[--switch-off:var(--switch-track-active)] not-data-disabled:not-data-readonly:active:[--switch-on:var(--switch-on-active)]",
    // A press inside a hovered label, on the switch or its text: one pseudo-class more
    // than the label's hover above, so the press wins over it.
    "[@media(hover:hover)]:[label:hover:active>&]:not-data-disabled:not-data-readonly:[--switch-off:var(--switch-track-active)] [@media(hover:hover)]:[label:hover:active>&]:not-data-disabled:not-data-readonly:[--switch-on:var(--switch-on-active)]",
    "[@media(hover:hover)]:has-[~label:hover:active]:not-data-disabled:not-data-readonly:[--switch-off:var(--switch-track-active)] [@media(hover:hover)]:has-[~label:hover:active]:not-data-disabled:not-data-readonly:[--switch-on:var(--switch-on-active)]",
    // A settings row's label sits in FieldContent beside the switch (htmlFor): its hover
    // and press light the switch too.
    "[@media(hover:hover)]:[[data-slot=field]:has(>[data-slot=field-content]>label:hover)>&]:not-data-disabled:not-data-readonly:[--switch-off:var(--switch-track-hover)] [@media(hover:hover)]:[[data-slot=field]:has(>[data-slot=field-content]>label:hover)>&]:not-data-disabled:not-data-readonly:[--switch-on:var(--switch-on-hover)]",
    "[@media(hover:hover)]:[[data-slot=field]:has(>[data-slot=field-content]>label:hover:active)>&]:not-data-disabled:not-data-readonly:[--switch-off:var(--switch-track-active)] [@media(hover:hover)]:[[data-slot=field]:has(>[data-slot=field-content]>label:hover:active)>&]:not-data-disabled:not-data-readonly:[--switch-on:var(--switch-on-active)]",
    // Off: the gray track and its hairline ring.
    "bg-(--switch-off) shadow-[inset_0_0_0_1px_var(--track-ring)]",
    // On: primary; in light, hover and press go a step further than Button's
    // (--switch-on-*). The smaller thumb leaves the track around it, so it needs no
    // ring of its own.
    "data-checked:bg-(--switch-on) data-checked:shadow-none data-checked:[--thumb-ring:transparent] data-checked:[--thumb-edge:transparent]",
  ],
  "yk-switch-thumb": "h-5 w-6 rounded-full bg-switch-thumb group-data-[size=sm]/switch:h-4 group-data-[size=sm]/switch:w-5",
  "yk-switch-thumb-surface": [
    "shadow-[0_1px_3px_0_var(--soft-lift),inset_0_var(--soft-edge-offset)_0_0_var(--thumb-edge),inset_0_0_0_1px_var(--thumb-ring)]",
    // On, the thumb moves to the end (the start in right to left) and shrinks around its
    // centre to 22×18 (18×14 at sm), 1px from the track's edge: translate and scale,
    // never width, so an animation later runs on the compositor and all move together.
    // The two scales differ by a sub-pixel, so the pill's ends never visibly distort.
    // No transition yet: the controls here change at once until the animation pass.
    "group-data-checked/switch:bg-switch-thumb-checked group-data-checked/switch:translate-x-4 group-data-checked/switch:scale-x-[calc(22/24)] group-data-checked/switch:scale-y-90",
    "group-data-[size=sm]/switch:group-data-checked/switch:translate-x-3 group-data-[size=sm]/switch:group-data-checked/switch:scale-x-90 group-data-[size=sm]/switch:group-data-checked/switch:scale-y-[87.5%]",
    "rtl:group-data-checked/switch:-translate-x-4 rtl:group-data-[size=sm]/switch:group-data-checked/switch:-translate-x-3",
  ],
} satisfies Recipe

export default recipe
