"use client"

import * as React from "react"
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

// Inside a popup that opens in the middle of the screen (Dialog, Alert Dialog, Popover),
// a shorter panel shrank the popup from both ends, so it jumped on every tab change.
// There every panel stays mounted in one grid cell, the hidden ones invisible and inert
// (Base UI's), so the panels take the tallest one's height. On a page they hug.
const POPUP = "[data-slot=dialog-content],[data-slot=alert-dialog-content],[data-slot=popover-content]"

const InPopup = React.createContext(false)

/**
 * Tabs switch the panel below them. The list is a segmented control: the track is
 * the secondary button's fill, the selected tab a soft surface that slides to the
 * new tab, edge to edge. Sizes, padding and type match Button 1:1.
 */
function Tabs({ className, ref, ...props }: TabsPrimitive.Root.Props) {
  const root = React.useRef<HTMLDivElement | null>(null)
  const [inPopup, setInPopup] = React.useState(false)
  React.useLayoutEffect(() => {
    setInPopup(root.current?.closest(POPUP) != null)
  }, [])
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      root.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )
  return (
    <InPopup.Provider value={inPopup}>
      <TabsPrimitive.Root
        ref={setRef}
        data-slot="tabs"
        {...(inPopup ? { "data-in-popup": "" } : {})}
        className={cn(
          // Vertical (orientation="vertical"): the list stands beside the panel, 24 apart.
          "group/tabs flex flex-col gap-6 data-[orientation=vertical]:flex-row data-[orientation=vertical]:items-start",
          // In a popup: the list in the first row (or column), every panel in one cell after it.
          "data-in-popup:grid data-in-popup:grid-cols-1 data-in-popup:[&>[data-slot=tabs-content]]:col-start-1 data-in-popup:[&>[data-slot=tabs-content]]:row-start-2",
          "data-in-popup:data-[orientation=vertical]:grid-cols-[auto_minmax(0,1fr)] data-in-popup:data-[orientation=vertical]:[&>[data-slot=tabs-content]]:col-start-2 data-in-popup:data-[orientation=vertical]:[&>[data-slot=tabs-content]]:row-start-1",
          className,
        )}
        {...props}
      />
    </InPopup.Provider>
  )
}

const tabsListVariants = cva(
  [
    // Each tab hugs its label (SegmentedControl keeps equal
    // columns, the visible difference between the two). A list given a width grows its
    // tabs by equal shares (flex-auto on the tab). isolate keeps the indicator's
    // stacking inside the list.
    // w-max: the list keeps its tabs' widths; the scroller around it (TabsList) clips and
    // scrolls it when it does not fit.
    "group/tabs-list relative isolate inline-flex h-(--tabs-h) w-max font-medium",
    // Vertical: a column as wide as its widest tab; each tab takes the size's height.
    "data-[orientation=vertical]:h-auto data-[orientation=vertical]:flex-col",
  ],
  {
    variants: {
      // The list carries the size as variables, so each tab reads its own list's
      // size even when lists are nested.
      size: {
        xs: "[--tabs-h:--spacing(7)] text-label-sm [--tabs-px:--spacing(2.5)] [--tabs-icon-px:--spacing(2)] [--tabs-gap:--spacing(1)]",
        sm: "[--tabs-h:--spacing(8)] text-label [--tabs-px:--spacing(3)] [--tabs-icon-px:--spacing(2)] [--tabs-gap:--spacing(1)]",
        default: "[--tabs-h:--spacing(9)] text-label [--tabs-px:--spacing(4)] [--tabs-icon-px:--spacing(3)] [--tabs-gap:--spacing(2)]",
        lg: "[--tabs-h:--spacing(10)] text-label [--tabs-px:--spacing(6)] [--tabs-icon-px:--spacing(4)] [--tabs-gap:--spacing(2.5)]",
      },
      shape: {
        default: "rounded-lg",
        pill: "rounded-full",
      },
      // Last, so it wins over shape. default: the segmented track (forced colors drop
      // the fill, a border keeps it). line: no track, a 1px --border hairline under the
      // whole width, the selected tab's 1px line on the same pixel row; tabs hug their labels and never grow.
      variant: {
        default: "bg-segment-track forced-colors:border forced-colors:border-[ButtonBorder]",
        line: [
          "min-w-full rounded-none shadow-[inset_0_-1px_0_var(--border)] forced-colors:border-b forced-colors:border-[CanvasText]",
          // Vertical: the hairline runs down the start edge (it flips in RTL).
          "data-[orientation=vertical]:min-w-0 data-[orientation=vertical]:shadow-[inset_1px_0_0_var(--border)] rtl:data-[orientation=vertical]:shadow-[inset_-1px_0_0_var(--border)]",
          "forced-colors:data-[orientation=vertical]:border-b-0 forced-colors:data-[orientation=vertical]:border-s",
        ],
      },
    },
    defaultVariants: { size: "default", shape: "default", variant: "default" },
  },
)

interface TabsListProps extends TabsPrimitive.List.Props, VariantProps<typeof tabsListVariants> {}

/**
 * `activateOnFocus` is on: arrow keys switch the panel at once, which the WAI-ARIA
 * APG recommends when panels show without delay.
 */
/** Physical left/right edges with tabs hidden past them: the fade masks these. */
function readFade(scroller: HTMLElement) {
  const max = scroller.scrollWidth - scroller.clientWidth
  if (max <= 1) return "none"
  // In RTL scrollLeft runs from 0 (start, the right) to -max.
  const rtl = getComputedStyle(scroller).direction === "rtl"
  const fromLeft = rtl ? scroller.scrollLeft + max : scroller.scrollLeft
  const left = fromLeft > 1
  const right = fromLeft < max - 1
  return left && right ? "both" : left ? "left" : right ? "right" : "none"
}

/** Scrolls the scroller (never the page) just enough to show the selected tab whole. */
function revealSelected(scroller: HTMLElement, list: HTMLElement) {
  const tab = list.querySelector<HTMLElement>("[data-slot=tabs-trigger][aria-selected=true]")
  if (!tab || scroller.scrollWidth <= scroller.clientWidth) return
  const max = scroller.scrollWidth - scroller.clientWidth
  const rtl = getComputedStyle(scroller).direction === "rtl"
  const view = rtl ? scroller.scrollLeft + max : scroller.scrollLeft
  const pad = 4
  const start = list.offsetLeft + tab.offsetLeft - pad
  const end = list.offsetLeft + tab.offsetLeft + tab.offsetWidth + pad
  let next = view
  if (start < view) next = start
  else if (end > view + scroller.clientWidth) next = end - scroller.clientWidth
  if (next !== view) scroller.scrollLeft = rtl ? next - max : next
}

/** A tab list with no name is announced as just "tab list". */
function useNameWarning(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const node = ref.current
    if (node && !node.getAttribute("aria-label")?.trim() && !node.getAttribute("aria-labelledby")?.trim()) {
      console.warn('YolkUI TabsList: it has no name. Pass aria-label or aria-labelledby, e.g. "Settings".', node)
    }
  }, [ref])
}

function TabsList({ className, size, shape, variant, activateOnFocus = true, children, ref, ...props }: TabsListProps) {
  const scrollerRef = React.useRef<HTMLDivElement>(null)
  const listRef = React.useRef<HTMLDivElement | null>(null)
  useNameWarning(listRef)
  const setListRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      listRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )
  const [fade, setFade] = React.useState("none")

  // When the tabs do not fit, the list scrolls sideways (touch, wheel, arrow keys) with
  // no scrollbar; a fade marks each edge that hides tabs, and the selected tab is kept
  // in view (on load too, so a tab chosen at the end is not hidden).
  React.useLayoutEffect(() => {
    const scroller = scrollerRef.current
    const list = scroller?.firstElementChild as HTMLElement | null
    if (!scroller || !list) return
    const update = () => setFade(readFade(scroller))
    revealSelected(scroller, list)
    update()
    scroller.addEventListener("scroll", update, { passive: true })
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update)
    resize?.observe(scroller)
    resize?.observe(list)
    const selection = new MutationObserver(() => revealSelected(scroller, list))
    selection.observe(list, { attributes: true, attributeFilter: ["aria-selected"], subtree: true })
    return () => {
      scroller.removeEventListener("scroll", update)
      resize?.disconnect()
      selection.disconnect()
    }
  }, [])

  return (
    <div
      ref={scrollerRef}
      data-slot="tabs-scroller"
      data-fade={fade}
      className={cn(
        // 4px of padding, taken back by a -4px margin, so a tab's focus outline (2px at
        // offset 2) is never clipped by the scroll box; the layout does not move.
        "relative -m-1 w-fit max-w-[calc(100%+--spacing(2))] overflow-x-auto overflow-y-hidden overscroll-x-contain p-1",
        "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        // A list given the full width (w-full, or line's min-w-full) takes the scroller with it.
        "has-[>.w-full]:w-[calc(100%+--spacing(2))] has-[>[data-variant=line][data-orientation=horizontal]]:w-[calc(100%+--spacing(2))]",
        // The fade: 40px at each edge that hides tabs. line keeps its bottom 5px (the
        // padding and the hairline) unmasked, so the hairline runs to the edge.
        "data-[fade=left]:[--tabs-fade:linear-gradient(to_right,transparent,black_40px)]",
        "data-[fade=right]:[--tabs-fade:linear-gradient(to_left,transparent,black_40px)]",
        "data-[fade=both]:[--tabs-fade:linear-gradient(to_right,transparent,black_40px,black_calc(100%-40px),transparent)]",
        "not-data-[fade=none]:[mask-image:var(--tabs-fade)]",
        "not-data-[fade=none]:has-[>[data-variant=line]]:[mask-image:var(--tabs-fade),linear-gradient(black,black)]",
        "has-[>[data-variant=line]]:[mask-size:100%_calc(100%-5px),100%_5px] has-[>[data-variant=line]]:[mask-position:top,bottom] [mask-repeat:no-repeat]",
      )}
    >
      <TabsPrimitive.List
        ref={setListRef}
        data-slot="tabs-list"
        data-size={size ?? "default"}
        data-shape={shape ?? "default"}
        data-variant={variant ?? "default"}
        activateOnFocus={activateOnFocus}
        className={cn(tabsListVariants({ size, shape, variant }), className)}
        {...props}
      >
        {children}
        {/* The selected surface, the same as SegmentedControl's (--segment-indicator, soft's
            shadow), under the labels, sliding between tabs. It comes after the tabs: Base UI's
            script that places it before hydration looks for the selected tab when it runs,
            so the server HTML already shows the selection. */}
        <TabsPrimitive.Indicator
          data-slot="tabs-indicator"
          renderBeforeHydration
          className={cn(
            "absolute inset-y-0 left-(--active-tab-left) -z-1 w-(--active-tab-width) rounded-[inherit]",
            // Vertical: full width, at the active tab's top and height.
            "data-[orientation=vertical]:inset-x-0 data-[orientation=vertical]:bottom-auto data-[orientation=vertical]:top-(--active-tab-top) data-[orientation=vertical]:h-(--active-tab-height) data-[orientation=vertical]:w-auto",
            "bg-segment-indicator shadow-soft",
            "transition-[left,width,top,height] duration-200 ease-out motion-reduce:transition-none",
            "forced-colors:bg-[Highlight] forced-colors:forced-color-adjust-none",
            // line: a 1px --foreground line on the list's bottom row, over the hairline.
            "group-data-[variant=line]/tabs-list:bg-foreground group-data-[variant=line]/tabs-list:shadow-none",
            "group-data-[variant=line]/tabs-list:data-[orientation=horizontal]:top-auto group-data-[variant=line]/tabs-list:data-[orientation=horizontal]:h-px",
            // line, vertical: a 1px line down the start edge, over the hairline.
            "group-data-[variant=line]/tabs-list:data-[orientation=vertical]:end-auto group-data-[variant=line]/tabs-list:data-[orientation=vertical]:w-px",
          )}
        />
      </TabsPrimitive.List>
    </div>
  )
}

/** Wraps bare text in a span, so an icon is genuinely first or last for the padding rules. */
function wrapText(children: React.ReactNode) {
  const result: React.ReactNode[] = []
  let text: string[] = []
  const flush = () => {
    if (text.length === 0) return
    result.push(
      <span key={`text-${result.length}`} className="min-w-0 truncate">
        {text.join("")}
      </span>,
    )
    text = []
  }
  React.Children.toArray(children).forEach((child) => {
    if (typeof child === "string" || typeof child === "number") {
      text.push(String(child))
    } else {
      flush()
      result.push(child)
    }
  })
  flush()
  return result
}

function TabsTrigger({ className, children, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-full min-w-0 shrink-0 grow basis-auto cursor-pointer items-center justify-center gap-(--tabs-gap) rounded-[inherit] whitespace-nowrap",
        // Vertical: the size's height, labels at the start, every tab the column's width.
        "data-[orientation=vertical]:h-(--tabs-h) data-[orientation=vertical]:flex-none data-[orientation=vertical]:justify-start",
        "px-(--tabs-px) has-[>svg:first-child]:ps-(--tabs-icon-px) has-[>svg:last-child]:pe-(--tabs-icon-px)",
        // Icon-only: a square the list's height.
        "has-[>svg:only-child]:aspect-square has-[>svg:only-child]:flex-none has-[>svg:only-child]:px-0",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] in-data-[size=xs]:[&_svg:not([class*='size-'])]:size-3.5 in-data-[size=xs]:[&_svg:not([class*='size-'])]:[stroke-width:2.571] in-data-[size=sm]:[&_svg:not([class*='size-'])]:size-3.5 in-data-[size=sm]:[&_svg:not([class*='size-'])]:[stroke-width:2.571]",
        // Text rests at secondary's 65% (70% dark), as SegmentedControl. Hover and press only bring it to
        // full strength, never a fill: the sliding selection is the feedback.
        "text-secondary-foreground/65 dark:text-secondary-foreground/70",
        "not-aria-disabled:hover:text-secondary-foreground focus-visible:text-secondary-foreground",
        "data-active:text-soft-foreground transition-[color]",
        // Button's focus outline, above the neighbouring tabs.
        "outline-none focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring",
        // Inactive keeps pointer events (a tooltip can explain why): full-strength
        // text faded to 60%, as Button.
        "aria-disabled:cursor-not-allowed aria-disabled:text-secondary-foreground aria-disabled:opacity-60",
        "forced-colors:data-active:text-[HighlightText] forced-colors:data-active:forced-color-adjust-none",
        "forced-colors:aria-disabled:text-[GrayText] forced-colors:aria-disabled:opacity-100",
        // line: tabs never grow, the selected label is --foreground, the focus outline
        // gets a small radius of its own (the list has none).
        "group-data-[variant=line]/tabs-list:flex-none group-data-[variant=line]/tabs-list:rounded-md group-data-[variant=line]/tabs-list:data-active:text-foreground",
        "forced-colors:group-data-[variant=line]/tabs-list:data-active:text-[CanvasText]",
        className,
      )}
      {...props}
    >
      {wrapText(children)}
    </TabsPrimitive.Tab>
  )
}

/** The panel keeps a visible focus outline when it takes focus. */
function TabsContent({ className, keepMounted, ...props }: TabsPrimitive.Panel.Props) {
  const inPopup = React.useContext(InPopup)
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      keepMounted={keepMounted || inPopup}
      // In a popup a hidden panel keeps its place (see Tabs): no hidden attribute, which
      // would take it out of the layout; it is invisible, and Base UI makes it inert.
      {...(inPopup ? { hidden: false } : {})}
      className={cn(
        "data-hidden:invisible",
        "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring",
        "group-data-[orientation=vertical]/tabs:min-w-0 group-data-[orientation=vertical]/tabs:flex-1",
        className,
      )}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
export type { TabsListProps }
