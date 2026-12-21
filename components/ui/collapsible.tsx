"use client"

import * as React from "react"
import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible"
import { mergeProps } from "@base-ui/react/merge-props"

import { cn } from "@/lib/utils"

// One button that shows and hides one piece of content: more rows of a list,
// advanced settings, a folder in a tree. For several sections under headings, use
// Accordion. shadcn's parts and names on Base UI Collapsible, so pasted code works.
//
//   <Collapsible>
//     <CollapsibleTrigger render={<Button variant="ghost" />}>Show details</CollapsibleTrigger>
//     <CollapsibleContent>Three more rows.</CollapsibleContent>
//   </Collapsible>
//
// The trigger has no look of its own: `render` gives it one (a Button, most often).

// className may be a function of the state (Base UI's); cn() would drop it.
// Copied into each file, never added to lib/utils (a project installed earlier
// keeps its old utils, and an import of a new export would break it).
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

function Collapsible(props: CollapsiblePrimitive.Root.Props) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

// Development only: a trigger with no text (an icon alone) is announced as just
// "button". After a frame, once a Tooltip (type="label") has wired aria-labelledby.
function useNameWarning(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const frame = requestAnimationFrame(() => {
      const node = ref.current
      if (!node) return
      const named =
        node.textContent?.trim() ||
        node.getAttribute("aria-label")?.trim() ||
        node.getAttribute("aria-labelledby")?.trim()
      if (!named) console.warn("YolkUI CollapsibleTrigger: it has no name. Give it text, or an aria-label.", node)
    })
    return () => cancelAnimationFrame(frame)
  }, [ref])
}

type TriggerRender<State> =
  | React.ReactElement
  | ((props: React.HTMLAttributes<HTMLElement> & { ref?: React.Ref<HTMLElement> }, state: State) => React.ReactElement)
  | undefined

/**
 * Base UI puts the native `disabled` on its trigger, which takes it out of the Tab
 * order, so a Tooltip could never say why. This render function swaps it for
 * `aria-disabled` (Base UI still ignores the press), then hands the props to the
 * consumer's `render`, merged as Base UI merges them, refs joined.
 */
function focusableWhenDisabled<State extends { disabled: boolean }>(render: TriggerRender<State>) {
  return (props: React.HTMLAttributes<HTMLElement> & { ref?: React.Ref<HTMLElement> }, state: State) => {
    const next: typeof props & { disabled?: boolean } = { ...props }
    delete next.disabled
    if (state.disabled) next["aria-disabled"] = true
    if (typeof render === "function") return render(next, state)
    const element = (render ?? <button />) as React.ReactElement<Record<string, unknown> & { ref?: React.Ref<HTMLElement> }>
    const ownRef = element.props.ref
    const nextRef = next.ref
    const ref =
      ownRef && nextRef
        ? (node: HTMLElement | null) => {
            for (const each of [nextRef, ownRef]) {
              if (typeof each === "function") each(node)
              else each.current = node
            }
          }
        : (ownRef ?? nextRef)
    return React.cloneElement(element, { ...mergeProps(next as never, element.props as never), ref })
  }
}

/**
 * The button. It says whether the content shows (aria-expanded) and stays
 * focusable when disabled (aria-disabled), so a Tooltip can say why.
 */
function CollapsibleTrigger({ ref, render, ...props }: CollapsiblePrimitive.Trigger.Props & { ref?: React.Ref<HTMLButtonElement> }) {
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  useNameWarning(triggerRef)
  // Our ref and the caller's (a TooltipTrigger passes one) both get the button.
  const mergedRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      triggerRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLButtonElement | null>).current = node
    },
    [ref],
  )
  return (
    <CollapsiblePrimitive.Trigger
      ref={mergedRef}
      data-slot="collapsible-trigger"
      {...props}
      render={focusableWhenDisabled(render as TriggerRender<CollapsiblePrimitive.Trigger.State>)}
    />
  )
}

// Content that closes while focus is inside it (a "Done" button in it, `open` set
// from outside) would drop focus on the page's start. Focus moves to the trigger of
// the same collapsible as the content starts to close, or, with no animation, as it
// leaves the page.
function focusTrigger(panel: HTMLElement) {
  if (!panel.contains(document.activeElement)) return
  const root = panel.closest("[data-slot=collapsible]")
  const triggers = root?.querySelectorAll<HTMLElement>("[data-slot=collapsible-trigger]") ?? []
  // A nested collapsible has triggers of its own inside this root: skip them.
  for (const trigger of triggers) {
    if (trigger.closest("[data-slot=collapsible]") === root) {
      trigger.focus()
      return
    }
  }
}

/**
 * The content. It slides open to its own height (Base UI measures it into
 * --collapsible-panel-height), 150ms, at once when the system asks for reduced
 * motion. Put padding on what is inside, not on this part, or a closing panel
 * stops at the padding's height before it leaves.
 */
function CollapsibleContent({ className, ref, ...props }: CollapsiblePrimitive.Panel.Props & { ref?: React.Ref<HTMLDivElement> }) {
  const panelRef = React.useRef<HTMLDivElement | null>(null)
  const observerRef = React.useRef<MutationObserver | null>(null)
  const mergedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      // Detached while still in the page, so focus inside it can still be read.
      if (!node && panelRef.current) focusTrigger(panelRef.current)
      observerRef.current?.disconnect()
      observerRef.current = null
      if (node) {
        const observer = new MutationObserver(() => {
          if (!node.hasAttribute("data-open")) focusTrigger(node)
        })
        observer.observe(node, { attributes: true, attributeFilter: ["data-open"] })
        observerRef.current = observer
      }
      panelRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node
    },
    [ref],
  )
  return (
    <CollapsiblePrimitive.Panel
      ref={mergedRef}
      data-slot="collapsible-content"
      className={mergeClassName(
        cn(
          // Clipped top and bottom only, so a focus outline inside is not cut at the sides.
          "h-(--collapsible-panel-height) overflow-y-clip transition-[height] duration-150 ease-out",
          "data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
