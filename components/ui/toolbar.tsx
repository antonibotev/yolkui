"use client"

import * as React from "react"
import { Toolbar as ToolbarPrimitive } from "@base-ui/react/toolbar"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Button, ButtonLink, type ButtonLinkProps, type ButtonProps } from "@/components/ui/button"
import { Toggle, type ToggleProps } from "@/components/ui/toggle"
import { ToggleGroup, ToggleGroupItem, type ToggleGroupProps } from "@/components/ui/toggle-group"

type ToolbarSize = "xs" | "sm" | "default" | "lg"

type Orientation = "horizontal" | "vertical"

const ToolbarContext = React.createContext<{ size: ToolbarSize; disabled: boolean; orientation: Orientation }>({
  size: "default",
  disabled: false,
  orientation: "horizontal",
})

const toolbarVariants = cva(
  [
    "group/toolbar flex items-center gap-1",
    // Horizontal: w-max, the items keep their widths and never wrap; the scroller
    // around it (Toolbar) clips and scrolls when they do not fit. Vertical: a column.
    "w-max data-[orientation=vertical]:w-fit data-[orientation=vertical]:flex-col",
    // The separator's length follows the items: 16 beside 28 and 32, 20 beside 36 and 40.
    "[--toolbar-separator-length:--spacing(5)] data-[size=xs]:[--toolbar-separator-length:--spacing(4)] data-[size=sm]:[--toolbar-separator-length:--spacing(4)]",
  ],
  {
    variants: {
      variant: {
        // No surface: the items sit on whatever is behind them (a card header, an
        // editor's frame), which is where most toolbars live.
        ghost: "[--toolbar-separator:var(--border)]",
        // Outline Button's bar: its fill and edge, rounded 12 = the items' 8 + 4 inside.
        outline: [
          "rounded-xl bg-outline-fill p-1 inset-ring inset-ring-outline-border [--toolbar-separator:var(--outline-border)]",
          "forced-colors:border forced-colors:border-[CanvasText]",
        ],
        // The soft surface, for a bar over content. On dark the bar (gray-800) is
        // where the items' fills sit (hover --accent 900/800, on --secondary-active
        // 800/700), so they would vanish or sink; the bar re-points those tokens a
        // step up instead of styling its items, which stay as they are.
        soft: [
          "rounded-xl bg-soft p-1 shadow-soft [--toolbar-separator:var(--border)]",
          "dark:[--accent:var(--soft-hover)] dark:[--accent-active:var(--soft-active)]",
          "dark:[--secondary-active:var(--soft-active)] dark:[--toggle-active:color-mix(in_oklab,var(--soft-active)_88%,var(--foreground))]",
          "dark:[--toolbar-separator:var(--soft-active)]",
          "forced-colors:border forced-colors:border-[CanvasText]",
        ],
      },
    },
    defaultVariants: { variant: "ghost" },
  },
)

/** Hands a node to a ref the caller passed, a function or an object. */
function setRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) (ref as React.RefObject<T | null>).current = value
}

/** Base UI's className may be a function of the part's state; keep it working. */
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

/**
 * The edges with items hidden past them: the fade masks these (as Tabs). Physical
 * left/right for a horizontal toolbar, top/bottom for a vertical one.
 */
function readFade(scroller: HTMLElement, orientation: Orientation) {
  if (orientation === "vertical") {
    const max = scroller.scrollHeight - scroller.clientHeight
    if (max <= 1) return "none"
    const top = scroller.scrollTop > 1
    const bottom = scroller.scrollTop < max - 1
    return top && bottom ? "both" : top ? "top" : bottom ? "bottom" : "none"
  }
  const max = scroller.scrollWidth - scroller.clientWidth
  if (max <= 1) return "none"
  // In RTL scrollLeft runs from 0 (start, the right) to -max.
  const rtl = getComputedStyle(scroller).direction === "rtl"
  const fromLeft = rtl ? scroller.scrollLeft + max : scroller.scrollLeft
  const left = fromLeft > 1
  const right = fromLeft < max - 1
  return left && right ? "both" : left ? "left" : right ? "right" : "none"
}

/**
 * Scrolls the scroller (never the page) just enough to show an item whole, plus the
 * fade's 40px where it can, so a focused item never sits under the fade.
 */
function reveal(scroller: HTMLElement, item: HTMLElement, orientation: Orientation) {
  const pad = 40
  if (orientation === "vertical") {
    const max = scroller.scrollHeight - scroller.clientHeight
    if (max <= 0) return
    const box = scroller.getBoundingClientRect()
    const rect = item.getBoundingClientRect()
    const view = scroller.scrollTop
    const start = rect.top - box.top + view - pad
    const end = rect.bottom - box.top + view + pad
    let next = view
    if (start < view) next = Math.max(0, start)
    else if (end > view + scroller.clientHeight) next = Math.min(max, end - scroller.clientHeight)
    if (next !== view) scroller.scrollTop = next
    return
  }
  if (scroller.scrollWidth <= scroller.clientWidth) return
  const max = scroller.scrollWidth - scroller.clientWidth
  const rtl = getComputedStyle(scroller).direction === "rtl"
  const view = rtl ? scroller.scrollLeft + max : scroller.scrollLeft
  const box = scroller.getBoundingClientRect()
  const rect = item.getBoundingClientRect()
  const start = rect.left - box.left + view - pad
  const end = rect.right - box.left + view + pad
  let next = view
  if (start < view) next = Math.max(0, start)
  else if (end > view + scroller.clientWidth) next = Math.min(max, end - scroller.clientWidth)
  if (next !== view) scroller.scrollLeft = rtl ? next - max : next
}

/** A toolbar with no name is announced as just "toolbar". */
function useNameWarning(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const node = ref.current
    if (node && !node.getAttribute("aria-label")?.trim() && !node.getAttribute("aria-labelledby")?.trim()) {
      console.warn('YolkUI Toolbar: it has no name. Pass aria-label or aria-labelledby, e.g. "Text formatting".', node)
    }
  }, [ref])
}

export interface ToolbarProps extends ToolbarPrimitive.Root.Props, VariantProps<typeof toolbarVariants> {
  /** The size of every item: Button's 28 · 32 · 36 · 40. */
  size?: ToolbarSize
}

/**
 * One row of mixed controls (buttons, toggles, toggle groups, separators) with a
 * single tab stop: Tab enters the toolbar once and the arrow keys move across all
 * of its items, as the WAI-ARIA APG toolbar pattern asks. Disabled items stay
 * reachable by the arrows (they are focusable, so a tooltip can say why).
 */
function Toolbar({
  className,
  variant,
  size = "default",
  orientation = "horizontal",
  disabled = false,
  onKeyDown,
  children,
  ref,
  ...props
}: ToolbarProps & { ref?: React.Ref<HTMLDivElement> }) {
  const toolbarRef = React.useRef<HTMLDivElement | null>(null)
  useNameWarning(toolbarRef)
  const mergedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      toolbarRef.current = node
      setRef(ref, node)
    },
    [ref],
  )
  const context = React.useMemo(() => ({ size, disabled, orientation }), [size, disabled, orientation])
  const scrollerRef = React.useRef<HTMLDivElement>(null)
  const [fade, setFade] = React.useState("none")
  // A toolbar that does not fit scrolls (touch, wheel, the arrow keys) with no
  // scrollbar, as Tabs: a horizontal one sideways, never wrapping onto a second line
  // or pushing the page wider (the 320px rule); a vertical one up and down, within
  // the height its container gives it. A fade marks each edge that hides items.
  React.useLayoutEffect(() => {
    const scroller = scrollerRef.current
    const toolbar = toolbarRef.current
    if (!scroller || !toolbar) return
    const update = () => setFade(readFade(scroller, orientation))
    update()
    scroller.addEventListener("scroll", update, { passive: true })
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update)
    resize?.observe(scroller)
    resize?.observe(toolbar)
    return () => {
      scroller.removeEventListener("scroll", update)
      resize?.disconnect()
    }
  }, [orientation])
  // The items are the roving-focus stops: every one carries a tabindex.
  const stops = () =>
    Array.from(toolbarRef.current?.querySelectorAll<HTMLElement>("[tabindex]") ?? []).filter(
      (item) => !item.matches(":disabled") && !item.closest("[hidden], [inert]"),
    )
  const isInactive = (item: Element) => item.getAttribute("aria-disabled") === "true"
  const entered = React.useRef(false)
  const pointerDown = React.useRef(false)
  // An item focused from the keyboard is kept in view, clear of the fade: the arrow
  // keys reach items past the edge, and the browser's own scroll on focus would stop
  // at the very edge. A pressed item is left where it is, or it would slide out from
  // under the pointer before the click lands. Tab enters on the first item that is
  // not disabled, as the WAI-ARIA APG asks: Base UI's roving stop starts on the first
  // item even when it is aria-disabled. A pointer is never redirected.
  const handleFocus: NonNullable<ToolbarPrimitive.Root.Props["onFocus"]> = (event) => {
    props.onFocus?.(event)
    const target = event.target as HTMLElement
    const fromOutside = !toolbarRef.current?.contains(event.relatedTarget as Node | null)
    if (!entered.current && fromOutside && !pointerDown.current && isInactive(target)) {
      entered.current = true
      const first = stops().find((item) => !isInactive(item))
      if (first) {
        first.focus()
        // Base UI moves its roving stop to the item a focus event names. This event still
        // names the disabled item, so left alone it would undo the move just made.
        event.preventBaseUIHandler()
        return
      }
    }
    entered.current = true
    if (scrollerRef.current && !pointerDown.current) reveal(scrollerRef.current, target, orientation)
  }
  // Home and End go to the first and last item, as in ToggleGroup and Tabs (the
  // WAI-ARIA APG lists them for a toolbar; Base UI's Toolbar leaves them out).
  const handleKeyDown: NonNullable<ToolbarPrimitive.Root.Props["onKeyDown"]> = (event) => {
    onKeyDown?.(event)
    if (event.key !== "Home" && event.key !== "End") return
    const target = event.target as HTMLElement
    // Base UI prevents every key but Tab on a disabled item that stays focusable, so it
    // cannot be pressed; that is not a handler taking Home or End.
    if (event.defaultPrevented && !isInactive(target)) return
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (target.closest("input, textarea, select, [contenteditable=true]")) return
    const items = stops()
    const next = event.key === "Home" ? items[0] : items[items.length - 1]
    if (!next) return
    event.preventDefault()
    next.focus()
  }
  const toolbar = (
    <ToolbarPrimitive.Root
      ref={mergedRef}
      data-slot="toolbar"
      data-variant={variant ?? "ghost"}
      data-size={size}
      data-orientation={orientation}
      // A disabled toolbar is never handed to Base UI: its toggle groups would
      // disable their items natively, out of the tab order. Each item takes it as
      // its own and stays focusable (aria-disabled), as every inactive control here.
      aria-disabled={disabled || undefined}
      {...(disabled ? { "data-disabled": "" } : {})}
      orientation={orientation}
      className={mergeClassName(toolbarVariants({ variant }), className)}
      {...props}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      onPointerDownCapture={(event) => {
        props.onPointerDownCapture?.(event)
        pointerDown.current = true
        requestAnimationFrame(() => (pointerDown.current = false))
      }}
    >
      <ToolbarContext.Provider value={context}>{children}</ToolbarContext.Provider>
    </ToolbarPrimitive.Root>
  )
  return (
    <div
      ref={scrollerRef}
      data-slot="toolbar-scroller"
      data-orientation={orientation}
      data-fade={fade}
      className={cn(
        // 4px of padding, taken back by a -4px margin, so an item's focus outline (2px at
        // offset 2) and the soft bar's lift are never clipped; the layout does not move.
        "relative -m-1 w-fit p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        // Horizontal: as wide as the container allows, then it scrolls sideways. A
        // toolbar given the full width (w-full) takes the scroller with it.
        "data-[orientation=horizontal]:max-w-[calc(100%+--spacing(2))] data-[orientation=horizontal]:overflow-x-auto data-[orientation=horizontal]:overflow-y-hidden data-[orientation=horizontal]:overscroll-x-contain",
        "has-[>.w-full]:w-[calc(100%+--spacing(2))]",
        // Vertical: as tall as the container allows (a container with a height, such
        // as a full-height side rail), then it scrolls up and down. h-full on the
        // toolbar takes the scroller with it.
        "data-[orientation=vertical]:max-h-[calc(100%+--spacing(2))] data-[orientation=vertical]:overflow-x-hidden data-[orientation=vertical]:overflow-y-auto data-[orientation=vertical]:overscroll-y-contain",
        "has-[>.h-full]:h-[calc(100%+--spacing(2))]",
        // The fade: 40px at each edge that hides items, as Tabs.
        "data-[fade=left]:[--toolbar-fade:linear-gradient(to_right,transparent,black_40px)]",
        "data-[fade=right]:[--toolbar-fade:linear-gradient(to_left,transparent,black_40px)]",
        "data-[orientation=horizontal]:data-[fade=both]:[--toolbar-fade:linear-gradient(to_right,transparent,black_40px,black_calc(100%-40px),transparent)]",
        "data-[fade=top]:[--toolbar-fade:linear-gradient(to_bottom,transparent,black_40px)]",
        "data-[fade=bottom]:[--toolbar-fade:linear-gradient(to_top,transparent,black_40px)]",
        "data-[orientation=vertical]:data-[fade=both]:[--toolbar-fade:linear-gradient(to_bottom,transparent,black_40px,black_calc(100%-40px),transparent)]",
        "not-data-[fade=none]:[mask-image:var(--toolbar-fade)]",
      )}
    >
      {toolbar}
    </div>
  )
}

const iconSizes = { xs: "icon-xs", sm: "icon-sm", default: "icon", lg: "icon-lg" } as const

export interface ToolbarButtonProps extends ButtonProps {
  ref?: React.Ref<HTMLButtonElement>
}

/**
 * A Button in the toolbar, ghost by default, at the toolbar's size. size="icon"
 * makes it the square icon-only button of that size; give it an aria-label.
 */
function ToolbarButton({ variant = "ghost", size, disabled, className, ref, ...props }: ToolbarButtonProps) {
  const toolbar = React.useContext(ToolbarContext)
  const resolvedSize = size === "icon" ? iconSizes[toolbar.size] : (size ?? toolbar.size)
  const inactive = toolbar.disabled || disabled
  return (
    <ToolbarPrimitive.Button
      ref={ref}
      disabled={inactive}
      render={
        <Button
          data-slot="toolbar-button"
          variant={variant}
          size={resolvedSize}
          disabled={inactive}
          className={cn(
            // A ghost Button rests at the Toggle's off colour, so the row reads as one
            // tone and only what is on stands out; hover, press and focus bring it to
            // full strength as Button does. Outside a toolbar Button is unchanged.
            variant === "ghost" && "text-muted-foreground dark:text-muted-foreground",
            "focus-visible:z-10",
            className,
          )}
          {...props}
        />
      }
    />
  )
}

export interface ToolbarToggleProps extends ToggleProps {
  ref?: React.Ref<HTMLButtonElement>
}

/** A Toggle in the toolbar, at the toolbar's size. */
function ToolbarToggle({ size, disabled, className, ref, ...props }: ToolbarToggleProps) {
  const toolbar = React.useContext(ToolbarContext)
  const inactive = toolbar.disabled || disabled
  return (
    <ToolbarPrimitive.Button
      ref={ref}
      disabled={inactive}
      render={
        <Toggle
          data-slot="toolbar-toggle"
          size={size ?? toolbar.size}
          disabled={inactive}
          className={cn("focus-visible:z-10", className)}
          {...props}
        />
      }
    />
  )
}

/**
 * A ToggleGroup in the toolbar, at the toolbar's size. Its items join the
 * toolbar's arrow-key order: the toolbar, not the group, moves focus.
 */
function ToolbarToggleGroup({
  size,
  orientation,
  disabled,
  ...props
}: ToggleGroupProps & { ref?: React.Ref<HTMLDivElement> }) {
  const toolbar = React.useContext(ToolbarContext)
  return (
    <ToggleGroup
      size={size ?? toolbar.size}
      orientation={orientation ?? toolbar.orientation}
      disabled={toolbar.disabled || disabled}
      {...props}
    />
  )
}

export interface ToolbarToggleItemProps extends ToggleProps {
  ref?: React.Ref<HTMLButtonElement>
}

/**
 * An item of a ToolbarToggleGroup: a ToggleGroupItem rendered through
 * Toolbar.Button, Base UI's documented way to put a toggle in a toolbar.
 */
function ToolbarToggleItem({ disabled, ref, ...props }: ToolbarToggleItemProps) {
  const toolbar = React.useContext(ToolbarContext)
  const inactive = toolbar.disabled || disabled
  return <ToolbarPrimitive.Button ref={ref} disabled={inactive} render={<ToggleGroupItem disabled={inactive} {...props} />} />
}

export interface ToolbarLinkProps extends ButtonLinkProps {
  ref?: React.Ref<HTMLAnchorElement>
}

/**
 * A link in the toolbar, styled as a ghost Button at the toolbar's size, in the
 * arrow-key order. size="icon" is that size's square; give it an aria-label.
 */
function ToolbarLink({ variant = "ghost", size, className, ref, ...props }: ToolbarLinkProps) {
  const toolbar = React.useContext(ToolbarContext)
  const resolvedSize = size === "icon" ? iconSizes[toolbar.size] : (size ?? toolbar.size)
  return (
    <ToolbarPrimitive.Link
      ref={ref}
      render={
        <ButtonLink
          data-slot="toolbar-link"
          variant={variant}
          size={resolvedSize}
          className={cn(variant === "ghost" && "text-muted-foreground dark:text-muted-foreground", "focus-visible:z-10", className)}
          {...props}
        />
      }
    />
  )
}

/** A Base UI Toolbar.Group: items that are disabled together. */
function ToolbarGroup({ className, ...props }: ToolbarPrimitive.Group.Props) {
  return (
    <ToolbarPrimitive.Group
      data-slot="toolbar-group"
      className={mergeClassName(
        "flex flex-wrap items-center gap-1 group-data-[orientation=vertical]/toolbar:flex-col",
        className,
      )}
      {...props}
    />
  )
}

/**
 * A line between items, read as a separator. Vertical in a horizontal toolbar and
 * the other way round; 4px of air on each side, on top of the toolbar's gap.
 */
function ToolbarSeparator({ className, ...props }: ToolbarPrimitive.Separator.Props) {
  return (
    <ToolbarPrimitive.Separator
      data-slot="toolbar-separator"
      className={mergeClassName(
        cn(
          "shrink-0 bg-(--toolbar-separator)",
          "aria-[orientation=vertical]:mx-1 aria-[orientation=vertical]:h-(--toolbar-separator-length) aria-[orientation=vertical]:w-px",
          "aria-[orientation=horizontal]:my-1 aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-(--toolbar-separator-length)",
          // Forced colors keeps the line as a system colour, or the fill would be dropped.
          "forced-colors:bg-[CanvasText]",
        ),
        className,
      )}
      {...props}
    />
  )
}

export {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarLink,
  ToolbarSeparator,
  ToolbarToggle,
  ToolbarToggleGroup,
  ToolbarToggleItem,
  toolbarVariants,
}
