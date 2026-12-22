"use client"

import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// the line at 1.5px for the size drawn: 2.25 at 16px, 2.571 at 14, 3 at 12.

// The browser's own <select>, dressed. Only the closed control is ours: the open
// list is the system's (a wheel on iOS, a sheet on Android, a menu on desktop) and
// cannot be styled. For options with icons or descriptions, a custom select.
//
//   <Field>
//     <FieldLabel>Country</FieldLabel>
//     <NativeSelect defaultValue="ch">
//       <NativeSelectOption value="ch">Switzerland</NativeSelectOption>
//       …
//     </NativeSelect>
//   </Field>
//
// The wrapper is the surface, as InputGroup is for Input: fill, edge, focus outline
// and corners are drawn on it, and the transparent select fills it. So a ButtonGroup,
// which squares the corners of its children, reaches the shape you see.

const nativeSelectVariants = cva(
  [
    "group/native-select relative inline-flex w-fit min-w-0 items-stretch",
    // 16px on phones: iOS Safari zooms the page into any field under 16px on focus.
    // 14px from md up, where nothing zooms. The select inherits it.
    "yk-native-select",
    // Focus as Input: 2px from the edge to 1px outside it, at once (no transition).
    "outline-none outline-ring has-[select:focus-visible]:outline-2 has-[select:focus-visible]:outline-solid has-[select:focus-visible]:-outline-offset-1",
    // Invalid is never red alone: pair it with a FieldError message. Each variant
    // turns its own edge red below.
    "has-[select[aria-invalid=true]]:outline-destructive",
    "has-[select:disabled]:opacity-60",
    // Forced-colors mode drops fills and box-shadows: a system-colour border keeps the
    // edge. Disabled turns GrayText there instead of fading, as Input does.
    "forced-colors:border forced-colors:border-[CanvasText]",
    "forced-colors:has-[select:disabled]:opacity-100 forced-colors:has-[select:disabled]:border-[GrayText] forced-colors:has-[select:disabled]:text-[GrayText]",
  ],
  {
    variants: {
      variant: {
        // Input's surface, so a select in a form matches the fields around it. Hover
        // darkens the ring, never while the focus outline shows.
        soft: [
          "yk-native-select-variant-soft",
          "has-[select[aria-invalid=true]]:shadow-soft-invalid",
          "not-has-[select:disabled,select:focus-visible]:has-[select[aria-invalid=true]]:hover:shadow-soft-invalid-hover",
        ],
        // The outline Button's surface: flat, for a select on its own (a filter, a
        // table's page size). Beside an Input in a form it would not match.
        outline: [
          "yk-native-select-variant-outline",
          "has-[select[aria-invalid=true]]:border-destructive",
        ],
        // The secondary Button's fill: for a filter or a sort in a toolbar.
        secondary: [
          "yk-native-select-variant-secondary",
          "has-[select[aria-invalid=true]]:inset-ring has-[select[aria-invalid=true]]:inset-ring-destructive",
        ],
      },
      // Button's and Input's heights.
      size: {
        xs: "yk-native-select-size-xs",
        sm: "yk-native-select-size-sm",
        default: "yk-native-select-size-default",
        lg: "yk-native-select-size-lg",
      },
      shape: {
        default: "yk-native-select-shape-default",
        pill: "yk-native-select-shape-pill",
      },
    },
    defaultVariants: { variant: "soft", size: "default", shape: "default" },
  },
)

// The select itself: transparent, the whole hit area. The end padding leaves room
// for the chevron: its inset, its 16px (14 at xs) and 8 before the text.
const nativeSelectControlVariants = cva(
  [
    // appearance-none drops the browser's own arrow; the chevron is drawn over the
    // select and lets the pointer through. The corners follow the surface, so a
    // browser that paints the select (autofill) never squares them.
    "h-full w-full min-w-0 cursor-pointer appearance-none truncate yk-native-select-control outline-none",
    "disabled:cursor-not-allowed",
    "yk-native-select-control-surface",
    "autofill:[-webkit-text-fill-color:var(--foreground)]",
  ],
  {
    variants: {
      size: {
        xs: "yk-native-select-control-size-xs",
        sm: "yk-native-select-control-size-sm",
        default: "yk-native-select-control-size-default",
        lg: "yk-native-select-control-size-lg",
      },
      shape: { default: "", pill: "" },
    },
    compoundVariants: [
      // A pill needs more room at the ends, or the text runs into the curve (Input's).
      { shape: "pill", size: "xs", className: "yk-native-select-control-shape-pill-size-xs" },
      { shape: "pill", size: "sm", className: "yk-native-select-control-shape-pill-size-sm" },
      { shape: "pill", size: "default", className: "yk-native-select-control-shape-pill-size-default" },
      { shape: "pill", size: "lg", className: "yk-native-select-control-shape-pill-size-lg" },
    ],
    defaultVariants: { size: "default", shape: "default" },
  },
)

// The chevron's inset from the end, by size and shape; it never scales past 16px.
const chevronVariants = cva(
  [
    "pointer-events-none absolute top-1/2 yk-native-select-chevron",
    "forced-colors:text-[CanvasText] forced-colors:group-has-[select:disabled]/native-select:text-[GrayText]",
  ],
  {
    variants: {
      size: { xs: "end-2.5 yk-native-select-chevron-size-xs", sm: "end-3", default: "end-3", lg: "end-3.5" },
      shape: { default: "", pill: "" },
    },
    compoundVariants: [
      { shape: "pill", size: "default", className: "end-3.5" },
      { shape: "pill", size: "lg", className: "end-4.5" },
    ],
    defaultVariants: { size: "default", shape: "default" },
  },
)

export interface NativeSelectProps
  extends Omit<React.ComponentProps<"select">, "size" | "multiple" | "className">,
    VariantProps<typeof nativeSelectVariants> {
  /** The new value on every change, beside onChange (Base UI's name, as on Field controls). */
  onValueChange?: (value: string) => void
  /** Styles the surface, which owns the layout: width, margins. It is as wide as the longest option by default. */
  className?: string
}

function NativeSelect({ className, variant, size, shape, ...props }: NativeSelectProps) {
  return (
    <div
      data-slot="native-select-wrapper"
      // Not data-variant: a ButtonGroup reads that as a button's. A soft select is a
      // field to the group, as Input is.
      data-select-variant={variant ?? "soft"}
      data-size={size ?? "default"}
      data-shape={shape ?? "default"}
      className={cn(nativeSelectVariants({ variant, size, shape }), className)}
    >
      {/* Field.Control, so a FieldLabel targets it and a FieldDescription and FieldError
          are read with it; outside a Field it is a plain select. */}
      <FieldPrimitive.Control
        render={<select />}
        data-slot="native-select"
        data-variant={variant ?? "soft"}
        data-size={size ?? "default"}
        data-shape={shape ?? "default"}
        className={cn(nativeSelectControlVariants({ size, shape }))}
        {...(props as FieldPrimitive.Control.Props)}
      />
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.25}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        data-slot="native-select-icon"
        className={cn(chevronVariants({ size, shape }))}
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  )
}

/** One option. `<option value="" disabled>` as the first one is a placeholder. */
function NativeSelectOption(props: React.ComponentProps<"option">) {
  return <option data-slot="native-select-option" {...props} />
}

/** A labelled group of options, shown as a heading in the open list. */
function NativeSelectOptGroup(props: React.ComponentProps<"optgroup">) {
  return <optgroup data-slot="native-select-optgroup" {...props} />
}

export { NativeSelect, NativeSelectOption, NativeSelectOptGroup, nativeSelectVariants }
