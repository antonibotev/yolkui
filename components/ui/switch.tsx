"use client"

import * as React from "react"
import { Switch as SwitchPrimitive } from "@base-ui/react/switch"

import { cn } from "@/lib/utils"

/**
 * A setting that takes effect at once. Off, a gray track (--switch-track) holds the
 * soft thumb, a 24×20 pill, flush; on, the track fills with --primary and the thumb
 * moves to the end and shrinks to 22×18, so the track shows 1px around it.
 * Label it by wrapping it in FieldLabel, or put it beside a FieldContent in a
 * horizontal Field for a settings row.
 */
const switchClassName = [
  "peer group/switch relative inline-flex h-5 w-10 shrink-0 cursor-pointer items-center rounded-full",
  "data-[size=sm]:h-4 data-[size=sm]:w-8",
  // A 24px hit area (WCAG 2.5.8): 2px above and below the 20px track, 4px at sm.
  "after:absolute after:inset-x-0 after:-inset-y-0.5 after:content-[''] data-[size=sm]:after:-inset-y-1",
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
  // Button's focus outline, at once (no colour transition at all).
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring",
  // Invalid draws the off track's ring and the thumb's in --destructive; on, it stays
  // primary and the red outline and FieldError carry it, as Checkbox.
  "aria-invalid:data-unchecked:[--track-ring:var(--destructive)] aria-invalid:data-unchecked:[--thumb-ring:var(--destructive)] aria-invalid:focus-visible:outline-destructive",
  // Disabled keeps focus and pointer events, so a tooltip can say why. It fades to 60%,
  // unless a FieldLabel holds it: the label fades instead, so the fades never stack.
  "data-disabled:cursor-not-allowed data-disabled:opacity-60 in-data-[slot=field-label]:data-disabled:opacity-100",
  // Read-only shows its value at full strength and is submitted, but cannot change:
  // no pointer and no hover or press, so it never looks like it will respond. (A
  // disabled radio is read-only to Base UI too; disabled's not-allowed wins there.)
  "data-readonly:not-data-disabled:cursor-default",
  // Forced colors drop fills and shadows, so the switch paints its own system colours:
  // a CanvasText ring and thumb off, Highlight with a HighlightText thumb on, GrayText
  // disabled (without the fade).
  "forced-colors:forced-color-adjust-none forced-colors:bg-[Canvas] forced-colors:shadow-[inset_0_0_0_1px_CanvasText] forced-colors:focus-visible:outline-[CanvasText]",
  "forced-colors:data-checked:bg-[Highlight]",
  "forced-colors:data-disabled:opacity-100 forced-colors:data-disabled:shadow-[inset_0_0_0_1px_GrayText] forced-colors:data-disabled:data-checked:bg-[GrayText]",
]

const thumbClassName = [
  "pointer-events-none block h-5 w-6 rounded-full bg-switch-thumb group-data-[size=sm]/switch:h-4 group-data-[size=sm]/switch:w-5",
  "shadow-[0_1px_3px_0_var(--soft-lift),inset_0_var(--soft-edge-offset)_0_0_var(--thumb-edge),inset_0_0_0_1px_var(--thumb-ring)]",
  // On, the thumb moves to the end (the start in right to left) and shrinks around its
  // centre to 22×18 (18×14 at sm), 1px from the track's edge: translate and scale,
  // never width, so an animation later runs on the compositor and all move together.
  // The two scales differ by a sub-pixel, so the pill's ends never visibly distort.
  // No transition yet: the controls here change at once until the animation pass.
  "group-data-checked/switch:bg-switch-thumb-checked group-data-checked/switch:translate-x-4 group-data-checked/switch:scale-x-[calc(22/24)] group-data-checked/switch:scale-y-90",
  "group-data-[size=sm]/switch:group-data-checked/switch:translate-x-3 group-data-[size=sm]/switch:group-data-checked/switch:scale-x-90 group-data-[size=sm]/switch:group-data-checked/switch:scale-y-[87.5%]",
  "rtl:group-data-checked/switch:-translate-x-4 rtl:group-data-[size=sm]/switch:group-data-checked/switch:-translate-x-3",
  "forced-colors:bg-[CanvasText] forced-colors:shadow-none forced-colors:group-data-checked/switch:bg-[HighlightText] forced-colors:group-data-disabled/switch:bg-[GrayText]",
  "forced-colors:group-data-disabled/switch:group-data-checked/switch:bg-[Canvas]",
]

interface SwitchProps extends Omit<SwitchPrimitive.Root.Props, "className" | "render"> {
  className?: string
  /** default is 40×20, sm 32×16. */
  size?: "default" | "sm"
}

/** The text that names a switch: aria-label, aria-labelledby, a wrapping label, or a label for its id. */
function nameOf(control: HTMLElement) {
  const text = (element: Element | null | undefined) => element?.textContent?.trim() ?? ""
  const labelledBy = (control.getAttribute("aria-labelledby") ?? "")
    .split(/\s+/)
    .map((id) => text(id ? document.getElementById(id) : null))
    .join("")
  // Base UI puts the id on the switch or on its hidden input (the next sibling).
  const input = control.nextElementSibling instanceof HTMLInputElement ? control.nextElementSibling : null
  const ids = [control.id, input?.id].filter(Boolean)
  const forLabel = ids.map((id) => text(document.querySelector(`label[for="${CSS.escape(id!)}"]`))).join("")
  return (control.getAttribute("aria-label")?.trim() ?? "") + labelledBy + text(control.closest("label")) + forLabel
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

function Switch({ className, size = "default", ref, inputRef, ...props }: SwitchProps) {
  const readOnlyInputRef = useReadOnlyInput(props.readOnly, inputRef)
  const switchRef = React.useRef<HTMLElement>(null)
  // In development, warn once when nothing names the switch: a screen reader would
  // say only "switch, off". After a frame, once Base UI has wired a label's id.
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const frame = requestAnimationFrame(() => {
      if (switchRef.current && !nameOf(switchRef.current)) {
        console.warn("YolkUI Switch: it has no name. Wrap it in FieldLabel with its text, or pass aria-label or aria-labelledby.", switchRef.current)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [])
  // Our ref and the caller's (a TooltipTrigger passes one) both get the switch.
  const mergedRef = React.useCallback(
    (node: HTMLElement | null) => {
      switchRef.current = node
      if (typeof ref === "function") ref(node as HTMLButtonElement)
      else if (ref) (ref as React.RefObject<HTMLElement | null>).current = node
    },
    [ref],
  )
  return (
    <SwitchPrimitive.Root
      inputRef={readOnlyInputRef}
      ref={mergedRef}
      data-slot="switch"
      data-size={size}
      className={cn(switchClassName, className)}
      // Base UI takes a disabled switch out of the tab order. Every inactive control
      // here stays focusable (aria-disabled), so a tooltip can say why on keyboard
      // focus too; clicks and Space are still ignored.
      render={(renderProps, state) => <span {...renderProps} tabIndex={state.disabled ? 0 : renderProps.tabIndex} />}
      {...props}
    >
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className={cn(thumbClassName)} />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
export type { SwitchProps }
