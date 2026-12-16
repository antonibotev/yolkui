"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// The group owns layout, never style: variant, size and state stay on each Button,
// and the group only merges the edges where two of them meet.
const buttonGroupVariants = cva(
  [
    "flex w-fit items-stretch",
    // Groups nest with a gap; the edge merging below skips nested groups. The gap
    // also lets them wrap like a toolbar, so a row of groups never runs off a phone
    // (a 5-control toolbar reached 359px at 320).
    "has-[>[data-slot=button-group]]:flex-wrap has-[>[data-slot=button-group]]:gap-2",
    // The focused button rises so its outline draws over both neighbours. A field
    // rises too while the input inside it has focus.
    "[&>*:focus-visible]:relative [&>*:focus-visible]:z-10",
    // A select's surface is its wrapper, so the wrapper rises while the select has focus.
    "[&>*:has(>select:focus-visible)]:relative [&>*:has(>select:focus-visible)]:z-10",
    // Above the soft overlay too (z-20), so the field's outline is never tinted by it.
    // Only while its text has focus: a focused icon button inside shows its own
    // outline, and a raised field would cover the group's ring with its fill.
    "[&>:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]):has(:focus-visible:not(button))]:relative",
    "[&>:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]):has(:focus-visible:not(button))]:z-30",
    // A field takes the room the buttons leave; give the group a width to set it.
    "[&>:is([data-slot=input],[data-slot=input-group])]:min-w-0 [&>:is([data-slot=input],[data-slot=input-group])]:flex-1",
    // Select renders a hidden <input> for the form right after its trigger, and while
    // its list is open Base UI's focus guards before it ([data-base-ui-focus-guard],
    // a span, a guard), which keep Tab in order. So every rule that reads the element
    // after a field also reads past those (:is() with each chain), and a trigger before
    // them is still the last child. A trigger carries aria-invalid itself, a field
    // inside it, so both are read.
    // Two fields side by side (a currency select and an amount) share one seam: the
    // second steps 1px over the first's edge, so their rings fall on one column. A
    // hovered or invalid one rises, so its ring is the seam while it shows.
    "data-[orientation=horizontal]:[&>:is(:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]),:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+input[aria-hidden=true]+:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]),:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+[data-base-ui-focus-guard]+*+[data-base-ui-focus-guard]+input[aria-hidden=true]+:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]))]:-ms-px",
    "[&>:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]):is(:hover,:is([aria-invalid=true],:has([aria-invalid=true]))):not(:has(:focus-visible:not(button)))]:relative",
    "[&>:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]):is(:hover,:is([aria-invalid=true],:has([aria-invalid=true]))):not(:has(:focus-visible:not(button)))]:z-1",
    // The group itself may shrink too: as a grid or flex item its automatic minimum
    // was the input's intrinsic width plus the buttons, so a w-full group in a
    // 272px column came out 314px and scrolled the page at 320px.
    "has-[>:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])]:min-w-0",
    // Soft variants carry their ring, edge and lift once, on the group: per button
    // they would stack at every seam into a 3px line. The lift stays on the group
    // and the ring and edge move to an overlay, so a hovered fill never covers them.
    "[&>[data-variant=soft]]:shadow-none",
    "[&:not(:has(>:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])))>[data-variant$=-soft]]:shadow-none",
    "has-[>[data-variant$=soft]]:relative has-[>[data-variant$=soft]]:rounded-lg",
    // Soft xs buttons round to 6, so the shared ring follows them.
    "has-[>[data-variant$=soft][data-shape=default]:is([data-size=xs],[data-size=icon-xs])]:rounded-md",
    // A pill field or button rounds the group fully, so the shared ring and lift
    // follow the curve. The [data-slot] outweighs rounded-lg above.
    "[&[data-slot]:has(>[data-shape=pill])]:rounded-full",
    "has-[>[data-variant$=soft]]:shadow-[0_1px_3px_0_var(--soft-lift)]",
    "has-[>[data-variant$=soft]]:after:pointer-events-none has-[>[data-variant$=soft]]:after:absolute",
    "has-[>[data-variant$=soft]]:after:inset-0 has-[>[data-variant$=soft]]:after:rounded-[inherit]",
    // The overlay sits above a focused button (z-10): beneath it, the button's fill
    // covered the ring along its edges and the button lost its border on focus. The
    // ring only runs along the group's outer edge, so it never covers the outline.
    "has-[>[data-variant$=soft]]:after:z-20",
    "has-[>[data-variant=soft]]:after:shadow-[inset_0_var(--soft-edge-offset)_0_0_var(--soft-edge),inset_0_0_0_1px_var(--soft-ring)]",
    "has-[>[data-variant=accent-soft]]:after:shadow-[inset_0_var(--soft-edge-offset)_0_0_var(--accent-soft-edge),inset_0_0_0_1px_var(--accent-soft-ring)]",
    "has-[>[data-variant=brand-soft]]:after:shadow-[inset_0_var(--soft-edge-offset)_0_0_var(--brand-soft-edge),inset_0_0_0_1px_var(--brand-soft-ring)]",
    // Accent-soft and brand-soft rings are coloured, so beside a field they stay on
    // the button: on the group they would tint the field's edge. The group then
    // carries no ring and no lift, and the field keeps its own.
    "[&:has(>:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])):not(:has(>[data-variant=soft]))]:shadow-none",
    "[&:has(>:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])):not(:has(>[data-variant=soft]))]:after:hidden",
    // At the seam only the button's ring shows: the button steps 1px over the field's
    // edge column and sits above it, covering the field's own ring there.
    "[&>:is(:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+[data-variant$=-soft],:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+input[aria-hidden=true]+[data-variant$=-soft],:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+[data-base-ui-focus-guard]+*+[data-base-ui-focus-guard]+input[aria-hidden=true]+[data-variant$=-soft])]:relative [&>:is(:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+[data-variant$=-soft],:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+input[aria-hidden=true]+[data-variant$=-soft],:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+[data-base-ui-focus-guard]+*+[data-base-ui-focus-guard]+input[aria-hidden=true]+[data-variant$=-soft])]:z-1 [&>:is(:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+[data-variant$=-soft],:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+input[aria-hidden=true]+[data-variant$=-soft],:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+[data-base-ui-focus-guard]+*+[data-base-ui-focus-guard]+input[aria-hidden=true]+[data-variant$=-soft])]:-ms-px",
    "[&>[data-variant$=-soft]:has(+:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]))]:relative [&>[data-variant$=-soft]:has(+:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]))]:z-1 [&>[data-variant$=-soft]:has(+:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]))]:-me-px",
    // A field is a soft surface too, so beside a soft button it hands its resting
    // ring, edge and lift to the group, or they would draw twice over the field.
    // Hover and invalid keep their own ring, which marks that one field. Read-only
    // never hovers, so it hands its ring over always. A ButtonGroupSeparator then
    // draws the seam, as between two soft buttons.
    "[&:has(>[data-variant=soft])>:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]):not(:hover):not(:is([aria-invalid=true],:has([aria-invalid=true])))]:shadow-none",
    "[&:has(>[data-variant=soft])>:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]):has([readonly])]:shadow-none",
  ],
  {
    variants: {
      // Outline buttons share one border: every child after the first drops its
      // leading border and inner corners. Nested groups keep their own.
      orientation: {
        // "First" and "last" count real children only. While a menu or popover
        // is open, Base UI puts focus guards (spans) around its trigger and a
        // hidden span after it, and a Select adds a hidden input: read by
        // position, a menu trigger at the start lost its start corners and
        // edge. So a child drops its start corners and edge only after a real
        // sibling, and its end corners only before one.
        horizontal: [
          "[&>:not([data-base-ui-focus-guard],input[aria-hidden=true],span:not([data-slot]))~:not([data-slot=button-group])]:rounded-s-none",
          "[&>:not([data-slot=button-group]):has(~:not([data-base-ui-focus-guard],input[aria-hidden=true],span:not([data-slot])))]:rounded-e-none",
          "[&>:not([data-base-ui-focus-guard],input[aria-hidden=true],span:not([data-slot]))~:not([data-slot=button-group])]:border-s-0",
        ],
        vertical: [
          "flex-col",
          "[&>:not([data-base-ui-focus-guard],input[aria-hidden=true],span:not([data-slot]))~:not([data-slot=button-group])]:rounded-t-none",
          "[&>:not([data-slot=button-group]):has(~:not([data-base-ui-focus-guard],input[aria-hidden=true],span:not([data-slot])))]:rounded-b-none",
          "[&>:not([data-base-ui-focus-guard],input[aria-hidden=true],span:not([data-slot]))~:not([data-slot=button-group])]:border-t-0",
        ],
      },
    },
    defaultVariants: { orientation: "horizontal" },
  },
)

export interface ButtonGroupProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof buttonGroupVariants> {}

/**
 * In development, warns once when the group has no name: a reader hears "group" with
 * nothing to say what the buttons do together.
 */
function useGroupNameWarning(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const frame = requestAnimationFrame(() => {
      const group = ref.current
      if (!group) return
      const labelledBy = (group.getAttribute("aria-labelledby") ?? "")
        .split(/\s+/)
        .map((id) => (id ? (document.getElementById(id)?.textContent?.trim() ?? "") : ""))
        .join("")
      if (!group.getAttribute("aria-label")?.trim() && !labelledBy) {
        console.warn("YolkUI ButtonGroup: the group has no name. Pass aria-label naming what the buttons do together.", group)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [ref])
}

/** Pass an aria-label naming what the buttons do together, e.g. "Text alignment". */
function ButtonGroup({ className, orientation, ref, ...props }: ButtonGroupProps) {
  const groupRef = React.useRef<HTMLDivElement | null>(null)
  const mergedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      groupRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )
  useGroupNameWarning(groupRef)
  return (
    <div
      ref={mergedRef}
      role="group"
      data-slot="button-group"
      data-orientation={orientation ?? "horizontal"}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  )
}

// A 1px line between two filled buttons. It is solid, never see-through, so no gap
// shows between the fills, and it takes its colour from the button before it.
// Translucent separators (accent, brand, soft) are drawn as an inset ring over the
// button's own fill. Outline needs none: those buttons already share a border.
const buttonGroupSeparatorVariants = cva(
  [
    "shrink-0 self-stretch bg-border",
    "[[data-variant=default]+&]:bg-primary-separator",
    "[[data-variant=secondary]+&]:bg-secondary-separator",
    "[[data-variant=destructive]+&]:bg-destructive-separator",
    "[[data-variant^=accent]+&]:bg-accent-primary [[data-variant^=accent]+&]:inset-ring [[data-variant^=accent]+&]:inset-ring-accent-primary-separator",
    "[[data-variant^=brand]+&]:bg-brand [[data-variant^=brand]+&]:inset-ring [[data-variant^=brand]+&]:inset-ring-brand-separator",
    "[[data-variant=soft]+&]:bg-soft [[data-variant=soft]+&]:inset-ring [[data-variant=soft]+&]:inset-ring-soft-ring",
    // After a field the separator sits over the field's last pixel column (-ms-px),
    // where the field's own ring would draw, and is see-through. Its line and the
    // field's hover or invalid ring then fall on the same column, so the seam never
    // moves.
    "[&:is(:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+input[aria-hidden=true]+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+[data-base-ui-focus-guard]+*+[data-base-ui-focus-guard]+input[aria-hidden=true]+*)]:relative [&:is(:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+input[aria-hidden=true]+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+[data-base-ui-focus-guard]+*+[data-base-ui-focus-guard]+input[aria-hidden=true]+*)]:-ms-px [&:is(:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+input[aria-hidden=true]+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+[data-base-ui-focus-guard]+*+[data-base-ui-focus-guard]+input[aria-hidden=true]+*)]:bg-transparent",
    "[&:is(:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+input[aria-hidden=true]+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+[data-base-ui-focus-guard]+*+[data-base-ui-focus-guard]+input[aria-hidden=true]+*)]:inset-ring [&:is(:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+input[aria-hidden=true]+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])+[data-base-ui-focus-guard]+*+[data-base-ui-focus-guard]+input[aria-hidden=true]+*)]:inset-ring-soft-ring",
    // While the field draws its own ring (hover, invalid), that ring is the seam: the
    // separator drops its line, or the two would draw on top of each other.
    "[&:is(:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]):hover:not(:has([readonly]))+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]):hover:not(:has([readonly]))+input[aria-hidden=true]+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]):hover:not(:has([readonly]))+[data-base-ui-focus-guard]+*+[data-base-ui-focus-guard]+input[aria-hidden=true]+*)]:inset-ring-0",
    "[&:is(:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]):is([aria-invalid=true],:has([aria-invalid=true]))+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]):is([aria-invalid=true],:has([aria-invalid=true]))+input[aria-hidden=true]+*,:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]):is([aria-invalid=true],:has([aria-invalid=true]))+[data-base-ui-focus-guard]+*+[data-base-ui-focus-guard]+input[aria-hidden=true]+*)]:inset-ring-0",
    // Before a field it mirrors that: over the field's first column (-me-px) and
    // above it (z-1), so the line and the field's own ring share one column. The
    // [data-slot] doubles the weight over the soft button's separator before it.
    "[&[data-slot]:has(+:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]))]:relative [&[data-slot]:has(+:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]))]:z-1 [&[data-slot]:has(+:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]))]:-me-px",
    "[&[data-slot]:has(+:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]))]:bg-transparent [&[data-slot]:has(+:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]))]:inset-ring [&[data-slot]:has(+:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]))]:inset-ring-soft-ring",
    // Ghost and link have no fill to sit on, so theirs is translucent and adapts
    // to whatever surface the group is on.
    "[[data-variant=ghost]+&]:bg-foreground/10 [[data-variant=link]+&]:bg-foreground/10",
  ],
  {
    variants: {
      orientation: {
        vertical: "w-px",
        horizontal: "h-px",
      },
    },
    defaultVariants: { orientation: "vertical" },
  },
)

export interface ButtonGroupSeparatorProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof buttonGroupSeparatorVariants> {}

/** Vertical by default, for a horizontal group. Purely visual, so hidden from assistive tech. */
function ButtonGroupSeparator({ className, orientation, ...props }: ButtonGroupSeparatorProps) {
  return (
    <div
      aria-hidden="true"
      data-slot="button-group-separator"
      data-orientation={orientation ?? "vertical"}
      className={cn(buttonGroupSeparatorVariants({ orientation }), className)}
      {...props}
    />
  )
}

/** Static context inside a group, such as "1–10 of 240". Mono, on --muted. */
function ButtonGroupText({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="button-group-text"
      className={cn(
        "flex items-center rounded-lg border bg-muted px-3 font-mono text-caption whitespace-nowrap text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

export { ButtonGroup, ButtonGroupSeparator, ButtonGroupText, buttonGroupVariants }
