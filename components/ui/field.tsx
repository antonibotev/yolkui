"use client"

import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { Fieldset as FieldsetPrimitive } from "@base-ui/react/fieldset"

import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// the line at 1.5px for the size drawn: 2.25 at 16px, 2.571 at 14, 3 at 12.

// Field wires a label, its control, a description and an error together: the
// label targets the control and the control's aria-describedby lists the rest.

// min-w-0: as a grid or flex item a field's automatic minimum was its input's
// intrinsic width (or FileInput's unwrapped text), so a form at 320px scrolled
// sideways. The surface inside already shrinks and truncates.
const fieldOrientation = {
  vertical: "flex-col",
  // A control beside its label (shadcn's `<Checkbox id/><FieldLabel htmlFor/>`), 8
  // apart, the control on the label's first line; a FieldContent beside it holds the
  // label and description. The label fills the row, so the row is the hit area.
  horizontal: "flex-row items-start gap-2 *:data-[slot=field-label]:flex-auto",
  // Stacked, beside each other once the FieldGroup around it is md wide.
  responsive:
    "flex-col @md/field-group:flex-row @md/field-group:items-center @md/field-group:gap-2 @md/field-group:*:data-[slot=field-label]:flex-auto @md/field-group:has-[>[data-slot=field-content]]:items-start",
}

type FieldProps = Omit<FieldPrimitive.Root.Props, "className"> & {
  className?: string
  /** vertical (the default) stacks label, control and text; horizontal puts the control beside its label. */
  orientation?: keyof typeof fieldOrientation
}

// Base UI's label, description, error and item throw outside a Field.Root. Ours
// also work outside one (a FieldDescription under a FieldSet's legend, a FieldLabel
// around a whole Field, as shadcn writes them): they fall back to plain elements.
const InField = React.createContext(false)

function Field({ className, orientation = "vertical", ...props }: FieldProps) {
  return (
    <InField.Provider value={true}>
      <FieldPrimitive.Root
        data-slot="field"
        data-orientation={orientation}
        className={cn("flex min-w-0 gap-1.5 has-[>[data-slot=radio-group]]:gap-3", fieldOrientation[orientation], className)}
        {...props}
      />
    </InField.Provider>
  )
}

/** Holds the label and description beside a control in a horizontal Field. */
function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="field-content" className={cn("flex min-w-0 flex-1 flex-col gap-1.5", className)} {...props} />
}

/** Stacks fields 24 apart and is the container a responsive Field measures. */
function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="field-group" className={cn("@container/field-group flex w-full min-w-0 flex-col gap-6", className)} {...props} />
}

/** A title that is not a label: the heading of a choice card or a group of fields. */
function FieldTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-title"
      className={cn("flex w-fit items-center gap-2 font-sans text-label font-medium text-foreground", className)}
      {...props}
    />
  )
}

/** A hairline between fields, with optional text on it ("Or continue with"). */
function FieldSeparator({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-separator"
      data-content={children ? "" : undefined}
      className={cn("relative flex h-5 items-center font-sans text-caption text-muted-foreground", className)}
      {...props}
    >
      <div aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-border" />
      {children && (
        // The text sits on the line and hides it under itself: the fill is the
        // surface's (Card sets --avatar-cutout to its own), the page's elsewhere.
        <span data-slot="field-separator-content" className="relative mx-auto bg-(--avatar-cutout,var(--background)) px-2">
          {children}
        </span>
      )}
    </div>
  )
}

function FieldLabel({
  className,
  onMouseDown,
  ...props
}: Omit<FieldPrimitive.Label.Props, "className"> & { className?: string }) {
  const inField = React.useContext(InField)
  const Label = (inField ? FieldPrimitive.Label : "label") as typeof FieldPrimitive.Label
  return (
    <Label
      data-slot="field-label"
      className={cn(
        "font-sans text-label text-foreground data-disabled:opacity-60",
        // In forced colors a disabled field's label turns GrayText like the field, not faded.
        "forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:opacity-100",
        // Around a Checkbox, a radio or a Switch the label is a row, 8 between control and text,
        // and the whole row is the hit area. A disabled one fades the label with it
        // (the control itself skips its fade here, so the two never stack).
        "has-[>:is([data-slot=checkbox],[data-slot=radio-group-item],[data-slot=switch])]:flex has-[>:is([data-slot=checkbox],[data-slot=radio-group-item],[data-slot=switch])]:w-fit has-[>:is([data-slot=checkbox],[data-slot=radio-group-item],[data-slot=switch])]:items-start has-[>:is([data-slot=checkbox],[data-slot=radio-group-item],[data-slot=switch])]:gap-2 has-[>:is([data-slot=checkbox],[data-slot=radio-group-item],[data-slot=switch])]:cursor-pointer",
        "has-[>:is([data-slot=checkbox],[data-slot=radio-group-item],[data-slot=switch])[data-readonly]:not([data-disabled])]:cursor-default has-[>:is([data-slot=checkbox],[data-slot=radio-group-item],[data-slot=switch])[data-disabled]]:cursor-not-allowed has-[>:is([data-slot=checkbox],[data-slot=radio-group-item],[data-slot=switch])[data-disabled]]:opacity-60",
        "forced-colors:has-[>:is([data-slot=checkbox],[data-slot=radio-group-item],[data-slot=switch])[data-disabled]]:text-[GrayText] forced-colors:has-[>:is([data-slot=checkbox],[data-slot=radio-group-item],[data-slot=switch])[data-disabled]]:opacity-100",
        // Beside a disabled Checkbox or radio (the label after it, htmlFor), the label
        // fades as well; each fades once, never on top of the other.
        "peer-data-[slot=checkbox]:peer-not-data-disabled:peer-not-data-readonly:cursor-pointer peer-data-[slot=radio-group-item]:peer-not-data-disabled:peer-not-data-readonly:cursor-pointer peer-data-[slot=switch]:peer-not-data-disabled:peer-not-data-readonly:cursor-pointer",
        "peer-data-disabled:cursor-not-allowed peer-data-disabled:opacity-60",
        "forced-colors:peer-data-disabled:text-[GrayText] forced-colors:peer-data-disabled:opacity-100",
        className,
      )}
      // Pressing a label blurs the focused control, then the click focuses it again,
      // so the focus outline blinks. Holding the press back keeps focus where it is;
      // the click still moves focus to the control. It also stops a double click
      // from selecting the label's text.
      onMouseDown={(event) => {
        onMouseDown?.(event)
        if (event.defaultPrevented || (event.target as HTMLElement).closest("button, input, select, textarea, a")) return
        event.preventDefault()
      }}
      {...(props as object)}
    />
  )
}

// In a field (or a radio's FieldItem) whose label holds a Checkbox or a radio, the
// description and error line up with the label's text, not the control (16 + 8 gap).
// Beside a Switch the indent is its width plus the gap: 40 + 8, or 32 + 8 at sm.
const besideCheckbox = cn(
  "[:is([data-slot=field],[data-slot=field-item]):has(>[data-slot=field-label]>:is([data-slot=checkbox],[data-slot=radio-group-item]))>&]:ps-6",
  "[[data-slot=field]:has(>[data-slot=field-label]>[data-slot=switch])>&]:ps-12",
  "[[data-slot=field]:has(>[data-slot=field-label]>[data-slot=switch][data-size=sm])>&]:ps-10",
)

function FieldDescription({
  className,
  ...props
}: Omit<FieldPrimitive.Description.Props, "className"> & { className?: string }) {
  const Description = (React.useContext(InField) ? FieldPrimitive.Description : "p") as typeof FieldPrimitive.Description
  return (
    <Description
      data-slot="field-description"
      className={cn("font-sans text-caption text-muted-foreground", besideCheckbox, className)}
      {...(props as object)}
    />
  )
}

/**
 * Shown while the field is invalid, and announced as it appears (role="alert"). Red
 * is never the only signal: an icon and words carry it too.
 */
function FieldError({
  className,
  children,
  errors,
  match,
  ...props
}: Omit<FieldPrimitive.Error.Props, "className"> & {
  className?: string
  /** A form library's errors (react-hook-form's `fieldState.error`, …): shown while there is one, each message once. */
  errors?: Array<{ message?: string } | undefined>
}) {
  const messages = [...new Set((errors ?? []).map((error) => error?.message).filter((message): message is string => !!message))]
  const content =
    children ??
    (messages.length > 1 ? (
      <ul className="ms-4 flex list-disc flex-col gap-1">
        {messages.map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
    ) : (
      messages[0]
    ))
  const inField = React.useContext(InField)
  const classes = cn(
    // The mark stays beside the first line when the message wraps or is a list.
    "flex items-start gap-1.5 font-sans text-caption text-destructive",
    "[&_ul]:ms-4 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-1",
    besideCheckbox,
    className,
  )
  // Empty inside a Field: Base UI writes the message itself, the one validate returns
  // or the browser's own ("Please fill out this field"), and shows it while invalid.
  if (inField && children == null && errors === undefined) {
    return (
      <FieldPrimitive.Error
        data-slot="field-error"
        role="alert"
        match={match}
        className={classes}
        render={(errorProps) => (
          <div {...errorProps}>
            {errorProps.children ? <ErrorIcon /> : null}
            {errorProps.children}
          </div>
        )}
        {...(props as object)}
      />
    )
  }
  if (content == null) return null
  // Outside a Field nothing knows the validity: the error shows while it has content.
  const Error = (inField ? FieldPrimitive.Error : "div") as typeof FieldPrimitive.Error
  return (
    <Error
      data-slot="field-error"
      // Announced as it appears: a screen reader reads an alert even when the element
      // is newly inserted (Base UI mounts the error only while the field is invalid),
      // where a polite live region added with its text is often skipped. One already
      // on the page at load is not read out.
      role="alert"
      // With errors from a form library, show them whatever the field's own validity says.
      {...(inField && { match: errors && messages.length > 0 ? true : match })}
      className={classes}
      {...(props as object)}
    >
      <ErrorIcon />
      {content}
    </Error>
  )
}

/**
 * The error's mark, so red is never the only signal. Drawn at 14px, its line 1.5px
 * as every glyph's.
 */
function ErrorIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.571}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="mt-px size-3.5 shrink-0"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" x2="12" y1="8" y2="12" />
      <line x1="12" x2="12.01" y1="16" y2="16" />
    </svg>
  )
}

/**
 * One option in a group (a radio, or a checkbox in a CheckboxGroup) with its own
 * label and description. Inside the group's Field, the group keeps one validity and
 * one error, and each item still wires its label and description to its control.
 */
function FieldItem({ className, ...props }: Omit<FieldPrimitive.Item.Props, "className"> & { className?: string }) {
  const item = <FieldPrimitive.Item data-slot="field-item" className={cn("flex min-w-0 flex-col gap-1.5", className)} {...props} />
  // Without a Field around the group, each item is its own field, so its label and
  // description still wire to its control.
  if (React.useContext(InField)) return item
  return <InField.Provider value={true}><FieldPrimitive.Root render={<div className="contents" />}>{item}</FieldPrimitive.Root></InField.Provider>
}

/** A native fieldset that groups related fields under one FieldLegend. */
function FieldSet({ className, ...props }: Omit<FieldsetPrimitive.Root.Props, "className"> & { className?: string }) {
  return <FieldsetPrimitive.Root data-slot="field-set" className={cn("m-0 flex min-w-0 flex-col gap-3 border-0 p-0", className)} {...props} />
}

/**
 * Names a FieldSet or a RadioGroup: screen readers hear it when focus enters the
 * group. In a horizontal RadioGroup it takes a line of its own above the items.
 */
function FieldLegend({
  className,
  variant = "legend",
  ...props
}: Omit<FieldsetPrimitive.Legend.Props, "className"> & {
  className?: string
  /** legend (the default) is 14/600, the heading of a group; label is 14/500, a field label's weight. */
  variant?: "legend" | "label"
}) {
  return (
    <FieldsetPrimitive.Legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn(
        "font-sans text-label font-semibold text-foreground data-[variant=label]:font-medium",
        "in-data-[orientation=horizontal]:basis-full",
        "data-disabled:opacity-60 forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:opacity-100",
        className,
      )}
      {...props}
    />
  )
}

export { Field, FieldLabel, FieldDescription, FieldError, FieldItem, FieldSet, FieldLegend, FieldContent, FieldGroup, FieldTitle, FieldSeparator }
