"use client"

import * as React from "react"
import { Fieldset as FieldsetPrimitive } from "@base-ui/react/fieldset"
import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { useDirection } from "@base-ui/react/direction-provider"
import { FieldRootContext, useFieldRootContext } from "@base-ui/react/internals/field-root-context"

import { cn } from "@/lib/utils"

/**
 * One choice from a short list that submits with a form. The circle wears the
 * field's soft surface off and fills with --primary on, with a dot in
 * --primary-foreground: Checkbox's surfaces in a circle.
 */
const radioClassName = [
  "peer group/radio relative inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full",
  // A 24px hit area around the 16px circle (WCAG 2.5.8).
  "after:absolute after:-inset-1 after:rounded-full after:content-['']",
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
  // Button's focus outline, at once (no colour transition at all).
  "outline-none focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring",
  // Invalid rings the circle in --destructive while off; on, it stays primary and
  // the red outline and the group's FieldError carry it, as Checkbox.
  "aria-invalid:not-data-checked:shadow-soft-invalid aria-invalid:focus-visible:outline-destructive",
  "aria-invalid:not-data-disabled:not-data-readonly:not-data-checked:hover:shadow-soft-invalid-hover",
  "[@media(hover:hover)]:[label:hover>&]:aria-invalid:not-data-disabled:not-data-readonly:not-data-checked:shadow-soft-invalid-hover",
  // Disabled keeps focus and pointer events, so a tooltip can say why. It fades to
  // 60%, unless a FieldLabel holds it: the label fades instead, circle and text
  // together, so the fades never stack.
  "data-disabled:cursor-not-allowed data-disabled:opacity-60 in-data-[slot=field-label]:data-disabled:opacity-100",
  // Read-only shows its value at full strength and is submitted, but cannot change:
  // no pointer and no hover or press, so it never looks like it will respond. (A
  // disabled radio is read-only to Base UI too; disabled's not-allowed wins there.)
  "data-readonly:not-data-disabled:cursor-default",
  // Forced colors drop fills and shadows: a CanvasText edge off, Highlight on,
  // GrayText disabled (without the fade). The fills are important, so the hover and
  // press fills never replace them under the pointer.
  "forced-colors:border forced-colors:border-[CanvasText]",
  "forced-colors:data-checked:border-[Highlight] forced-colors:data-checked:bg-[Highlight]! forced-colors:data-checked:text-[HighlightText]! forced-colors:data-checked:forced-color-adjust-none",
  "forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:opacity-100 forced-colors:data-disabled:data-checked:bg-[GrayText]!",
]

/**
 * In development, warns once when a group has no name: a reader hears "group" with
 * nothing to say what the options are for. A FieldLegend inside, aria-label, or an
 * outer fieldset with a legend (a FieldSet around it) all count.
 */
function useGroupNameWarning(ref: React.RefObject<HTMLElement | null>, component: string) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const frame = requestAnimationFrame(() => {
      const group = ref.current
      if (!group) return
      const text = (element: Element | null | undefined) => element?.textContent?.trim() ?? ""
      const nameOf = (element: Element) =>
        (element.getAttribute("aria-label")?.trim() ?? "") +
        (element.getAttribute("aria-labelledby") ?? "")
          .split(/\s+/)
          .map((id) => text(id ? document.getElementById(id) : null))
          .join("")
      const fieldset = group.parentElement?.closest("fieldset")
      const outer = fieldset ? nameOf(fieldset) + text(fieldset.querySelector(":scope > legend")) : ""
      if (!nameOf(group) && !outer) {
        console.warn(`YolkUI ${component}: the group has no name. Put a FieldLegend inside it, or pass aria-label.`, group)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [ref, component])
}

const itemSelector = "[data-slot=radio-group-item]"
const isDisabled = (item: HTMLElement) => item.getAttribute("aria-disabled") === "true"

// A disabled group reaches its items through this, not through Base UI's `disabled`:
// Base UI takes a disabled group out of the Tab order, and here a disabled control
// stays focusable.
const GroupDisabledContext = React.createContext(false)

interface RadioGroupProps extends Omit<RadioGroupPrimitive.Props<string>, "className"> {
  className?: string
  /** vertical (the default) stacks the items; horizontal puts them in a row, 24 apart, the legend above. */
  orientation?: "vertical" | "horizontal"
}

/**
 * The group is a fieldset: a FieldLegend inside names it (or pass aria-label), and
 * one value (a string) is shared by its items. Arrow keys move and select; a
 * disabled item is reached but never selected.
 */
function RadioGroup({ className, orientation = "vertical", disabled: disabledProp, onKeyDownCapture, onFocus, onPointerDownCapture, ...props }: RadioGroupProps) {
  const rootRef = React.useRef<HTMLElement>(null)
  const pointerDown = React.useRef(false)
  // A disabled Field disables the group too, and Base UI would take it out of the Tab
  // order. Base UI's group sees a Field that is not disabled and the group marks its
  // items itself; what is inside (labels, descriptions) still sees the Field as it is.
  const field = useFieldRootContext(true)
  const disabled = !!disabledProp || !!field.disabled
  const enabledField = React.useMemo(
    () => (field.disabled ? { ...field, disabled: false, state: { ...field.state, disabled: false } } : field),
    [field],
  )
  const direction = useDirection()
  useGroupNameWarning(rootRef, "RadioGroup")

  // Arrow keys reach a disabled item. Base UI's radio group skips anything with
  // aria-disabled and has no option to keep it, so the two moves that touch one are
  // ours: onto a disabled item, focus without selecting; off it, focus and select
  // the next. Every other move stays Base UI's. (SegmentedControl does the same.)
  const handleKeyDown: NonNullable<RadioGroupPrimitive.Props<string>["onKeyDownCapture"]> = (event) => {
    onKeyDownCapture?.(event)
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    const step = { ArrowDown: 1, ArrowUp: -1, ArrowRight: direction === "rtl" ? -1 : 1, ArrowLeft: direction === "rtl" ? 1 : -1 }[event.key]
    if (!step || !rootRef.current) return
    const items = Array.from(rootRef.current.querySelectorAll<HTMLElement>(itemSelector))
    const from = items.indexOf(document.activeElement as HTMLElement)
    if (from === -1) return
    const target = items[(from + step + items.length) % items.length]
    if (!isDisabled(target) && !isDisabled(items[from])) return
    event.preventDefault()
    event.stopPropagation()
    target.focus()
    // Selects it, through Base UI's own click handling (a disabled item ignores it).
    if (!isDisabled(target)) target.click()
  }

  // Tab enters on the checked radio even when it is disabled. Base UI moves the group's
  // Tab stop off a disabled radio, so the group sends focus that arrives from outside to
  // the checked one. It never redirects a pointer.
  const handleFocus: NonNullable<RadioGroupPrimitive.Props<string>["onFocus"]> = (event) => {
    onFocus?.(event)
    const root = rootRef.current
    if (!root || pointerDown.current || root.contains(event.relatedTarget as Node | null)) return
    const checked = root.querySelector<HTMLElement>(`${itemSelector}[aria-checked=true]`)
    if (!checked || checked === event.target || !isDisabled(checked)) return
    checked.focus()
    // This event still names the radio Base UI chose: left alone it would undo the move.
    event.preventBaseUIHandler()
  }

  return (
    <FieldRootContext.Provider value={enabledField}>
      {/* Fieldset.Root gives FieldLegend its context and names the group with it; it
          renders the radio group itself, so a reader hears one group, not a fieldset
          around a radiogroup. The group's own props go on the render element:
          Fieldset.Root would keep `disabled` for itself. */}
      <FieldsetPrimitive.Root
        ref={rootRef}
        // Base UI also lists the Field's description and error on the group, and every
        // radio already has them, so VoiceOver read the error twice on entry ("Email
        // Choose how…, Contact me by Choose how…"). The group keeps only an
        // aria-describedby passed to it.
        render={
          <RadioGroupPrimitive<string>
            {...props}
            onKeyDownCapture={handleKeyDown}
            onFocus={handleFocus}
            onPointerDownCapture={(event) => {
              onPointerDownCapture?.(event)
              pointerDown.current = true
              requestAnimationFrame(() => (pointerDown.current = false))
            }}
            render={(groupProps) => (
              <FieldRootContext.Provider value={field}>
                <GroupDisabledContext.Provider value={disabled}>
                  <div
                    {...groupProps}
                    aria-describedby={props["aria-describedby"]}
                    {...(disabled && { "aria-disabled": true, "data-disabled": "" })}
                  />
                </GroupDisabledContext.Provider>
              </FieldRootContext.Provider>
            )}
          />
        }
        data-slot="radio-group"
        data-orientation={orientation}
        aria-orientation={orientation}
        className={cn(
          "flex min-w-0 flex-col gap-3",
          // A description under the labels: 16 between items instead of 12.
          "has-[[data-slot=field-description]]:gap-4",
          // A row 24 apart, the legend on a line of its own above it.
          "data-[orientation=horizontal]:flex-row data-[orientation=horizontal]:flex-wrap data-[orientation=horizontal]:gap-x-6",
          className,
        )}
      />
    </FieldRootContext.Provider>
  )
}

/** The text that names a radio: aria-label, aria-labelledby, a wrapping label, or a label for its id. */
function nameOf(radio: HTMLElement) {
  const text = (element: Element | null | undefined) => element?.textContent?.trim() ?? ""
  const labelledBy = (radio.getAttribute("aria-labelledby") ?? "")
    .split(/\s+/)
    .map((id) => text(id ? document.getElementById(id) : null))
    .join("")
  // Base UI puts the id on the radio or on its hidden input (the next sibling).
  const input = radio.nextElementSibling instanceof HTMLInputElement ? radio.nextElementSibling : null
  const ids = [radio.id, input?.id].filter(Boolean)
  const forLabel = ids.map((id) => text(document.querySelector(`label[for="${CSS.escape(id!)}"]`))).join("")
  return (radio.getAttribute("aria-label")?.trim() ?? "") + labelledBy + text(radio.closest("label")) + forLabel
}

interface RadioGroupItemProps extends Omit<RadioPrimitive.Root.Props<string>, "className"> {
  className?: string
}

/** Hands a node to a ref the caller passed, a function or an object. */
function setRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) (ref as React.RefObject<T | null>).current = value
}

/**
 * One option. Wrap it in FieldLabel with its text, inside a FieldItem: the label is
 * part of the hit area. disabled keeps it focusable, as every inactive control here:
 * it is Base UI's readOnly (never selected) with aria-disabled, so a tooltip on it
 * can say why, on hover and on keyboard focus.
 */
function RadioGroupItem({ className, ref, disabled: disabledProp, readOnly, inputRef, ...props }: RadioGroupItemProps) {
  const disabled = React.useContext(GroupDisabledContext) || disabledProp
  const radioRef = React.useRef<HTMLElement>(null)
  const hiddenInputRef = React.useRef<HTMLInputElement>(null)

  // A disabled option is readOnly to Base UI (so it stays focusable), and a readOnly
  // radio that is checked would still submit. Disable its hidden input instead, as a
  // native disabled radio is left out of the form.
  React.useLayoutEffect(() => {
    if (hiddenInputRef.current) hiddenInputRef.current.disabled = !!disabled
  })
  const mergedInputRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      hiddenInputRef.current = node
      setRef(inputRef, node)
    },
    [inputRef],
  )

  // In development, warn once when nothing names the radio: a reader would say only "radio button".
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    // After a frame, once Base UI has wired a FieldLabel or a label's id.
    const frame = requestAnimationFrame(() => {
      if (radioRef.current && !nameOf(radioRef.current)) {
        console.warn("YolkUI RadioGroupItem: it has no name. Wrap it in FieldLabel with its text, or pass aria-label.", radioRef.current)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  // Our ref and the caller's (a TooltipTrigger passes one) both get the radio.
  const mergedRef = React.useCallback(
    (node: HTMLElement | null) => {
      radioRef.current = node
      if (typeof ref === "function") ref(node as HTMLButtonElement)
      else if (ref) (ref as React.RefObject<HTMLElement | null>).current = node
    },
    [ref],
  )

  return (
    <RadioPrimitive.Root
      ref={mergedRef}
      inputRef={mergedInputRef}
      data-slot="radio-group-item"
      readOnly={disabled || readOnly}
      // Only when set: an undefined key would overwrite Base UI's own attribute (a
      // disabled RadioGroup marks every item).
      {...(disabled && { "aria-disabled": true, "data-disabled": "" })}
      className={cn(radioClassName, className)}
      {...props}
    >
      <RadioPrimitive.Indicator data-slot="radio-group-indicator" className="size-1.5 rounded-full bg-current" />
    </RadioPrimitive.Root>
  )
}

export { RadioGroup, RadioGroupItem }
export type { RadioGroupProps, RadioGroupItemProps }
