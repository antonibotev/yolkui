"use client"

import * as React from "react"
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion"
import { mergeProps } from "@base-ui/react/merge-props"

import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// the line at 1.5px for the size drawn: 2.25 at 16px, 2.571 at 14, 3 at 12.

// A stack of headings, each opening the section under it: questions and answers,
// settings, filters. shadcn's parts and names on Base UI Accordion, so pasted code
// works. One section open at a time; `multiple` lets several stay open.
//
//   <Accordion defaultValue={["shipping"]}>
//     <AccordionItem value="shipping">
//       <AccordionTrigger>How long does shipping take?</AccordionTrigger>
//       <AccordionContent>Three to five working days.</AccordionContent>
//     </AccordionItem>
//   </Accordion>
//
// Each heading is its own Tab stop, Enter and Space open and close it (the WAI-ARIA
// accordion pattern; arrow keys between headings are no longer part of it).

// className may be a function of the state (Base UI's); cn() would drop it.
// Copied into each file, never added to lib/utils (a project installed earlier
// keeps its old utils, and an import of a new export would break it).
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

function Accordion({ className, ...props }: AccordionPrimitive.Root.Props) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      className={mergeClassName("flex w-full flex-col", className)}
      {...props}
    />
  )
}

// The id of an item's section while it is in the page. Base UI points the heading at its
// section only while open; the WAI-ARIA pattern asks for it whenever the section exists,
// as a closed one does with keepMounted or hiddenUntilFound.
const PanelIdContext = React.createContext<{ panelId: string | null; setPanelId: (id: string | null) => void } | null>(null)

/** A heading and its section. A line under each but the last; no box, so it sits in a card or a popover as text does. */
function AccordionItem({ className, children, ...props }: AccordionPrimitive.Item.Props) {
  const [panelId, setPanelId] = React.useState<string | null>(null)
  const panel = React.useMemo(() => ({ panelId, setPanelId }), [panelId])
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={mergeClassName("not-last:border-b not-last:border-border", className)}
      {...props}
    >
      <PanelIdContext.Provider value={panel}>{children}</PanelIdContext.Provider>
    </AccordionPrimitive.Item>
  )
}

// Development only: a heading with no text (an icon alone) is announced as just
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
      if (!named) console.warn("YolkUI AccordionTrigger: it has no name. Give it text, or an aria-label.", node)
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

type AccordionTriggerProps = AccordionPrimitive.Trigger.Props & {
  /** The heading level around the button (`h3` by default, Base UI's). Match the page's outline. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
}

/**
 * The heading's button, inside a real heading so screen readers list it with the
 * page's headings. At rest its text is a little faded, as a ghost Button's; under
 * the pointer, on focus and while its section is open it is at full strength, and
 * the chevron darkens with it. It and its section start on the line's edge. A disabled heading stays focusable (aria-disabled), so a
 * Tooltip can say why.
 */
function AccordionTrigger({
  className,
  children,
  headingLevel,
  render,
  ref,
  ...props
}: AccordionTriggerProps & { ref?: React.Ref<HTMLButtonElement> }) {
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const panelId = React.useContext(PanelIdContext)?.panelId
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
    <AccordionPrimitive.Header
      className="flex"
      {...(headingLevel ? { render: React.createElement(`h${headingLevel}`) } : {})}
    >
      <AccordionPrimitive.Trigger
        ref={mergedRef}
        data-slot="accordion-trigger"
        className={mergeClassName(
          cn(
            "group/accordion-trigger flex flex-1 cursor-pointer items-start justify-between gap-4 rounded-lg py-3 text-start text-label",
            "text-foreground/75 dark:text-foreground/85 not-aria-disabled:hover:text-foreground aria-expanded:text-foreground focus-visible:text-foreground aria-disabled:text-foreground",
            "not-aria-disabled:hover:[&_[data-slot=accordion-trigger-icon]]:text-foreground",
            // The outline sits 12px past the heading on each side, so it does not touch the
            // text; the heading itself keeps no padding and stays on the line's edge.
            "relative outline-none focus-visible:after:pointer-events-none focus-visible:after:absolute focus-visible:after:inset-y-0 focus-visible:after:-inset-x-3 focus-visible:after:rounded-lg",
            "focus-visible:after:outline-2 focus-visible:after:outline-solid focus-visible:after:outline-offset-2 focus-visible:after:outline-ring",
            "aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
            // Forced colors greys a native disabled button by itself, not an aria-disabled one.
            "forced-colors:aria-disabled:text-[GrayText] forced-colors:aria-disabled:opacity-100",
            "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25]",
          ),
          className,
        )}
        {...(panelId ? { "aria-controls": panelId } : {})}
        {...props}
        render={focusableWhenDisabled(render as TriggerRender<AccordionPrimitive.Trigger.State>)}
      >
        {children}
        <svg
          data-slot="accordion-trigger-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.25}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          // Faded at rest, so the hover's full colour shows, and still 3:1 against the page (it
          // tells open from closed). Beside the first line of a long heading; turns up with the
          // section it opens, at the section's own pace.
          className="mt-0.5 text-muted-foreground/65 dark:text-muted-foreground/60 transition-transform duration-150 ease-out group-aria-expanded/accordion-trigger:rotate-180 motion-reduce:transition-none forced-colors:text-[CanvasText]"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

/**
 * The section. It slides open to its own height (Base UI measures it into
 * --accordion-panel-height), 150ms, none when reduced motion is asked for. The
 * padding is on an inner box, so a closing panel collapses to 0 with nothing left.
 */
type AccordionContentProps = Omit<AccordionPrimitive.Panel.Props, "className"> & {
  /** Goes on the inner box that holds the text and its padding, as shadcn's. */
  className?: string
}

// A section that closes while focus is inside it (a "Done" button in it, a value set
// from outside) would drop focus on the page's start. Focus moves to its heading as the
// section starts to close, or, with no animation, as it leaves the page.
function focusHeading(panel: HTMLElement) {
  if (!panel.contains(document.activeElement)) return
  const heading = panel.getAttribute("aria-labelledby")
  if (heading) document.getElementById(heading)?.focus()
}

function AccordionContent({ className, children, ref, ...props }: AccordionContentProps & { ref?: React.Ref<HTMLDivElement> }) {
  const panelRef = React.useRef<HTMLDivElement | null>(null)
  const observerRef = React.useRef<MutationObserver | null>(null)
  const setPanelId = React.useContext(PanelIdContext)?.setPanelId
  const mergedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      setPanelId?.(node?.id || null)
      // Detached while still in the page, so focus inside it can still be read.
      if (!node && panelRef.current) focusHeading(panelRef.current)
      observerRef.current?.disconnect()
      observerRef.current = null
      if (node) {
        const observer = new MutationObserver(() => {
          if (!node.hasAttribute("data-open")) focusHeading(node)
        })
        observer.observe(node, { attributes: true, attributeFilter: ["data-open"] })
        observerRef.current = observer
      }
      panelRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node
    },
    [ref, setPanelId],
  )
  return (
    <AccordionPrimitive.Panel
      ref={mergedRef}
      data-slot="accordion-content"
      className="h-(--accordion-panel-height) overflow-hidden text-body-sm transition-[height] duration-150 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
      {...props}
    >
      <div
        className={cn(
          "pb-4 [&_a]:underline [&_a]:underline-offset-3 [&_p:not(:last-child)]:mb-4",
          className,
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Panel>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
export type { AccordionTriggerProps, AccordionContentProps }
