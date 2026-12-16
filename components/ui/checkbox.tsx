"use client"

import * as React from "react"
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group"
import { Fieldset as FieldsetPrimitive } from "@base-ui/react/fieldset"

import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// the line at 1.5px for the size drawn: 2.25 at 16px, 2.571 at 14, 3 at 12.

/**
 * An on/off choice that submits with a form. Off wears the field's soft surface (as
 * Input), on fills with --primary, so the two states differ by more than a tick.
 * Label it by wrapping it in FieldLabel: the label is part of the hit area.
 */
const checkboxClassName = [
  // peer: a sibling label can read the box with peer-data-disabled: / peer-data-checked:.
  // (peer-disabled: reads :disabled, which this span never is.)
  "peer group/checkbox relative inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-sm",
  // A 24px hit area around the 16px box (WCAG 2.5.8).
  "after:absolute after:-inset-1 after:content-['']",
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
  // Button's focus outline, at once (no colour transition at all).
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring",
  // Invalid draws the ring in --destructive while off; on, the box stays primary (a red
  // line on near-black barely shows) and the red outline and FieldError carry it.
  "aria-invalid:not-data-checked:not-data-indeterminate:shadow-soft-invalid aria-invalid:focus-visible:outline-destructive",
  "aria-invalid:not-data-disabled:not-data-readonly:not-data-checked:not-data-indeterminate:hover:shadow-soft-invalid-hover",
  "[@media(hover:hover)]:[label:hover>&]:aria-invalid:not-data-disabled:not-data-readonly:not-data-checked:not-data-indeterminate:shadow-soft-invalid-hover",
  // Disabled keeps focus and pointer events, so a tooltip can say why. It fades to 60%,
  // unless a FieldLabel holds it: the label fades instead, box and text together,
  // so the fades never stack.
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
  "forced-colors:data-indeterminate:border-[Highlight] forced-colors:data-indeterminate:bg-[Highlight]! forced-colors:data-indeterminate:text-[HighlightText]! forced-colors:data-indeterminate:forced-color-adjust-none",
  "forced-colors:data-disabled:border-[GrayText] forced-colors:data-disabled:opacity-100",
  "forced-colors:data-disabled:data-checked:bg-[GrayText]! forced-colors:data-disabled:data-indeterminate:bg-[GrayText]!",
]

interface CheckboxProps extends Omit<CheckboxPrimitive.Root.Props, "className" | "render"> {
  className?: string
}

/** The text that names a checkbox: aria-label, aria-labelledby, a wrapping label, or a label for its id. */
function nameOf(box: HTMLElement) {
  const text = (element: Element | null | undefined) => element?.textContent?.trim() ?? ""
  const labelledBy = (box.getAttribute("aria-labelledby") ?? "")
    .split(/\s+/)
    .map((id) => text(id ? document.getElementById(id) : null))
    .join("")
  // Base UI puts the id on the box or on its hidden input (the box's next sibling),
  // so look for a label of either.
  const input = box.nextElementSibling instanceof HTMLInputElement ? box.nextElementSibling : null
  const ids = [box.id, input?.id].filter(Boolean)
  const forLabel = ids.map((id) => text(document.querySelector(`label[for="${CSS.escape(id!)}"]`))).join("")
  return (box.getAttribute("aria-label")?.trim() ?? "") + labelledBy + text(box.closest("label")) + forLabel
}

/** In development, warns once when nothing names the checkbox: a screen reader would say only "checkbox". */
function useNameWarning(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    // After a frame, once Base UI has wired a FieldLabel or a label's id.
    const frame = requestAnimationFrame(() => {
      if (ref.current && !nameOf(ref.current)) {
        console.warn("YolkUI Checkbox: it has no name. Wrap it in FieldLabel with its text, or pass aria-label or aria-labelledby.", ref.current)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [ref])
}

/**
 * Keeps a read-only control's hidden input in step with what it shows. A label
 * around the control clicks that input; Base UI cancels the change, React puts the
 * old value back, and then the browser undoes its own toggle on top (react#9023),
 * so the form would submit the opposite of what shows. After the click settles,
 * the input is set from the control's aria-checked.
 */
function useReadOnlyInput(readOnly: boolean | undefined, inputRef: React.Ref<HTMLInputElement> | undefined) {
  const readOnlyRef = React.useRef(readOnly)
  React.useEffect(() => {
    readOnlyRef.current = readOnly
  })
  return React.useCallback(
    (node: HTMLInputElement | null) => {
      setRef(inputRef, node)
      if (!node) return
      const onClick = () => {
        if (!readOnlyRef.current) return
        setTimeout(() => {
          const control = node.previousElementSibling
          if (control?.hasAttribute("aria-checked")) node.checked = control.getAttribute("aria-checked") === "true"
        })
      }
      node.addEventListener("click", onClick)
      // A ref callback's cleanup (React 19): runs when the input leaves.
      return () => {
        node.removeEventListener("click", onClick)
        setRef(inputRef, null)
      }
    },
    [inputRef],
  )
}

/** Hands a node to a ref the caller passed, a function or an object. */
function setRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) (ref as React.RefObject<T | null>).current = value
}

function Checkbox({ className, ref, inputRef, ...props }: CheckboxProps) {
  const readOnlyInputRef = useReadOnlyInput(props.readOnly, inputRef)
  const boxRef = React.useRef<HTMLElement>(null)
  useNameWarning(boxRef)
  // Our ref and the caller's (a TooltipTrigger passes one) both get the box.
  const mergedRef = React.useCallback(
    (node: HTMLElement | null) => {
      boxRef.current = node
      if (typeof ref === "function") ref(node as HTMLButtonElement)
      else if (ref) (ref as React.RefObject<HTMLElement | null>).current = node
    },
    [ref],
  )
  return (
    <CheckboxPrimitive.Root
      inputRef={readOnlyInputRef}
      ref={mergedRef}
      data-slot="checkbox"
      className={cn(checkboxClassName, className)}
      // Base UI takes a disabled checkbox out of the tab order. Every inactive control
      // here stays focusable (aria-disabled), so a tooltip can say why on keyboard
      // focus too; clicks and Space are still ignored.
      render={(renderProps, state) => <span {...renderProps} tabIndex={state.disabled ? 0 : renderProps.tabIndex} />}
      {...props}
    >
      <CheckboxPrimitive.Indicator data-slot="checkbox-indicator" className="flex">
        {/* 12px glyphs drawn on a 12 viewBox, so the 1.5 stroke stays 1.5. */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="size-3 group-data-indeterminate/checkbox:hidden"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="hidden size-3 group-data-indeterminate/checkbox:block"
        >
          <path d="M5 12h14" />
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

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

interface CheckboxGroupProps extends Omit<CheckboxGroupPrimitive.Props, "className"> {
  className?: string
}

/**
 * Checkboxes that share one value (string[]). With allValues and a Checkbox marked
 * parent, the parent checks or clears every child and is mixed while only some are.
 * The group is a fieldset: a FieldLegend inside names it (or pass aria-label).
 */
function CheckboxGroup({ className, ...props }: CheckboxGroupProps) {
  const groupRef = React.useRef<HTMLElement>(null)
  useGroupNameWarning(groupRef, "CheckboxGroup")
  return (
    // Fieldset.Root gives FieldLegend its context and names the group with it; it
    // renders the checkbox group itself, so a reader hears one group. The group's
    // own props go on the render element: Fieldset.Root would keep `disabled`.
    <FieldsetPrimitive.Root
      ref={groupRef}
      // Base UI also lists the Field's description and error on the group, and every
      // checkbox already has them, so VoiceOver read the error twice on entry. The
      // group keeps only an aria-describedby passed to it.
      render={
        <CheckboxGroupPrimitive
          {...props}
          render={(groupProps) => <div {...groupProps} aria-describedby={props["aria-describedby"]} />}
        />
      }
      data-slot="checkbox-group"
      className={cn("flex min-w-0 flex-col gap-3", className)}
    />
  )
}

export { Checkbox, CheckboxGroup }
export type { CheckboxProps, CheckboxGroupProps }
