"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import { Menubar as MenubarPrimitive } from "@base-ui/react/menubar"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// The row of menus at the top of an application: File, Edit, View. Each menu is a
// Dropdown Menu, so its items, check and radio items, shortcuts and submenus are
// the same parts under Menubar's names. shadcn's parts and names on Base UI
// Menubar, so pasted code works.
//
//   <Menubar aria-label="Document">
//     <MenubarMenu>
//       <MenubarTrigger>File</MenubarTrigger>
//       <MenubarContent>
//         <MenubarItem>New tab <MenubarShortcut>⌘T</MenubarShortcut></MenubarItem>
//         <MenubarSeparator />
//         <MenubarItem>Print</MenubarItem>
//       </MenubarContent>
//     </MenubarMenu>
//   </Menubar>
//
// The bar is one Tab stop: the arrow keys move between its menus, and between the
// menus while one is open.

// className may be a function of the state (Base UI's); cn() would drop it.
// Copied into each file, never added to lib/utils (a project installed earlier
// keeps its old utils, and an import of a new export would break it).
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

/**
 * In development, warns once when the bar has no name: a reader hears "menu bar"
 * with nothing to say what it is for.
 */
function useNameWarning(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const frame = requestAnimationFrame(() => {
      const bar = ref.current
      if (!bar) return
      const labelledBy = (bar.getAttribute("aria-labelledby") ?? "")
        .split(/\s+/)
        .map((id) => (id ? (document.getElementById(id)?.textContent?.trim() ?? "") : ""))
        .join("")
      if (!bar.getAttribute("aria-label")?.trim() && !labelledBy) {
        console.warn('YolkUI Menubar: it has no name. Pass aria-label saying what the menus act on, e.g. "Document".', bar)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [ref])
}

/** The edges with menus hidden past them, for the fade. Physical, read the same in both directions. */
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

/**
 * Scrolls the row (never the page) just enough to show a menu's name whole, plus the
 * fade's 40px where it can, so a focused name never sits under the fade.
 */
function reveal(scroller: HTMLElement, item: HTMLElement) {
  if (scroller.scrollWidth <= scroller.clientWidth) return
  const pad = 40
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

/**
 * The bar: Toolbar's outlined surface, 40 tall with its 32px triggers. Name it
 * with `aria-label`. A bar with more menus than fit stays one row and scrolls
 * sideways, as Toolbar and Tabs do, with a fade at each edge that hides a menu.
 */
function Menubar({
  className,
  orientation = "horizontal",
  onKeyDownCapture,
  onFocus,
  onPointerDownCapture,
  ref,
  ...props
}: MenubarPrimitive.Props & { ref?: React.Ref<HTMLDivElement> }) {
  const barRef = React.useRef<HTMLDivElement | null>(null)
  const scrollerRef = React.useRef<HTMLDivElement>(null)
  const pointerDown = React.useRef(false)
  const [fade, setFade] = React.useState("none")
  React.useLayoutEffect(() => {
    const scroller = scrollerRef.current
    const bar = barRef.current
    if (!scroller || !bar || orientation !== "horizontal") return
    const update = () => setFade(readFade(scroller))
    update()
    scroller.addEventListener("scroll", update, { passive: true })
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update)
    resize?.observe(scroller)
    resize?.observe(bar)
    return () => {
      scroller.removeEventListener("scroll", update)
      resize?.disconnect()
    }
  }, [orientation])
  useNameWarning(barRef)
  const direction = useDirection()
  // A disabled menu stays reachable by the arrow keys (it is focusable, so a tooltip
  // can say why), but Base UI's roving focus skips anything with aria-disabled. The
  // moves in the bar that touch one are ours; every other move stays Base UI's.
  // Each name says its place among the names ("1 of 3"). Left to count for itself, a
  // screen reader also counts the hidden helpers Base UI puts beside an open menu's
  // name, and VoiceOver in Safari then says "1 of 6".
  React.useLayoutEffect(() => {
    const bar = barRef.current
    if (!bar) return
    const number = () => {
      const names = bar.querySelectorAll<HTMLElement>("[data-menubar-trigger]")
      names.forEach((name, index) => {
        const place = String(index + 1)
        const size = String(names.length)
        if (name.getAttribute("aria-posinset") !== place) name.setAttribute("aria-posinset", place)
        if (name.getAttribute("aria-setsize") !== size) name.setAttribute("aria-setsize", size)
      })
    }
    number()
    const observer = new MutationObserver(number)
    observer.observe(bar, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [])
  const handleKeyDown: NonNullable<MenubarPrimitive.Props["onKeyDownCapture"]> = (event) => {
    onKeyDownCapture?.(event)
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    const keys: Record<string, number> =
      orientation === "vertical"
        ? { ArrowDown: 1, ArrowUp: -1 }
        : { ArrowRight: direction === "rtl" ? -1 : 1, ArrowLeft: direction === "rtl" ? 1 : -1 }
    const step = keys[event.key]
    if (!step || !barRef.current) return
    const triggers = Array.from(barRef.current.querySelectorAll<HTMLElement>("[data-menubar-trigger]"))
    // Focus inside an open menu is not ours: its keys go to the menu.
    const from = triggers.indexOf(document.activeElement as HTMLElement)
    if (from === -1) return
    const target = triggers[(from + step + triggers.length) % triggers.length]
    const isDisabled = (trigger: HTMLElement) => trigger.getAttribute("aria-disabled") === "true"
    if (!isDisabled(target) && !isDisabled(triggers[from])) return
    event.preventDefault()
    event.stopPropagation()
    target.focus()
  }
  const mergedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      barRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node
    },
    [ref],
  )
  const bar = (
    <MenubarPrimitive
      ref={mergedRef}
      data-slot="menubar"
      orientation={orientation}
      onKeyDownCapture={handleKeyDown}
      // A name focused from the keyboard is kept in view, clear of the fade: the arrow
      // keys reach names past the edge. A pressed name is left where it is, or it would
      // slide out from under the pointer before the click lands.
      onFocus={(event) => {
        onFocus?.(event)
        const target = event.target as HTMLElement
        if (orientation !== "horizontal" || pointerDown.current || !scrollerRef.current) return
        if (target.hasAttribute("data-menubar-trigger")) reveal(scrollerRef.current, target)
      }}
      onPointerDownCapture={(event) => {
        onPointerDownCapture?.(event)
        pointerDown.current = true
        requestAnimationFrame(() => (pointerDown.current = false))
      }}
      className={mergeClassName(
        cn(
          // One row as wide as its menus: the scroller around it holds it to the page.
          "flex w-max items-center gap-1 rounded-xl bg-outline-fill p-1 inset-ring inset-ring-outline-border",
          "data-[orientation=vertical]:w-fit data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
          // Forced colors drops the ring, which is a shadow: a border keeps the bar's edge.
          "forced-colors:border forced-colors:border-[CanvasText]",
        ),
        className,
      )}
      {...props}
    />
  )
  return (
    <div
      ref={scrollerRef}
      data-slot="menubar-scroller"
      data-orientation={orientation}
      data-fade={fade}
      className={cn(
        // 4px of padding, taken back by a -4px margin, so a name's focus outline (2px at
        // offset 2) is never clipped; the layout does not move.
        "relative -m-1 w-fit p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        // As wide as the container allows, then it scrolls sideways. A bar given the
        // full width (w-full) takes the scroller with it.
        "data-[orientation=horizontal]:max-w-[calc(100%+--spacing(2))] data-[orientation=horizontal]:overflow-x-auto data-[orientation=horizontal]:overflow-y-hidden data-[orientation=horizontal]:overscroll-x-contain",
        "has-[>.w-full]:w-[calc(100%+--spacing(2))]",
        // The fade: 40px at each edge that hides a menu, as Toolbar and Tabs.
        "data-[fade=left]:[--menubar-fade:linear-gradient(to_right,transparent,black_40px)]",
        "data-[fade=right]:[--menubar-fade:linear-gradient(to_left,transparent,black_40px)]",
        "data-[fade=both]:[--menubar-fade:linear-gradient(to_right,transparent,black_40px,black_calc(100%-40px),transparent)]",
        "not-data-[fade=none]:[mask-image:var(--menubar-fade)]",
      )}
    >
      {bar}
    </div>
  )
}

/** One menu of the bar: its trigger and its content. */
function MenubarMenu(props: React.ComponentProps<typeof DropdownMenu>) {
  return <DropdownMenu data-slot="menubar-menu" {...props} />
}

function MenubarGroup(props: React.ComponentProps<typeof DropdownMenuGroup>) {
  return <DropdownMenuGroup data-slot="menubar-group" {...props} />
}

function MenubarPortal(props: React.ComponentProps<typeof DropdownMenuPortal>) {
  return <DropdownMenuPortal data-slot="menubar-portal" {...props} />
}

/**
 * A menu's name in the bar: a small ghost Button, lit while its menu is open. A
 * disabled one stays reachable with the arrow keys (aria-disabled).
 */
function MenubarTrigger({ className, ...props }: React.ComponentProps<typeof DropdownMenuTrigger>) {
  return (
    <DropdownMenuTrigger
      data-menubar-trigger=""
      render={<Button variant="ghost" size="sm" />}
      className={mergeClassName("shrink-0", className)}
      {...props}
    />
  )
}

/**
 * The menu, in a portal: Dropdown Menu's surface, 6 below the bar with its start
 * edge on the bar's.
 */
function MenubarContent({ align = "start", alignOffset = -4, sideOffset = 10, ...props }: React.ComponentProps<typeof DropdownMenuContent>) {
  return <DropdownMenuContent data-slot="menubar-content" align={align} alignOffset={alignOffset} sideOffset={sideOffset} {...props} />
}

/** The keys an item answers to, at its end. The item reads them into aria-keyshortcuts. */
function MenubarShortcut(props: React.ComponentProps<typeof DropdownMenuShortcut>) {
  return <DropdownMenuShortcut data-slot="menubar-shortcut" {...props} />
}

function MenubarItem(props: React.ComponentProps<typeof DropdownMenuItem>) {
  return <DropdownMenuItem data-slot="menubar-item" {...props} />
}

/** An item that is a link: `href`, or `render` for a router's Link. */
function MenubarLinkItem(props: React.ComponentProps<typeof DropdownMenuLinkItem>) {
  return <DropdownMenuLinkItem data-slot="menubar-link-item" {...props} />
}

function MenubarCheckboxItem(props: React.ComponentProps<typeof DropdownMenuCheckboxItem>) {
  return <DropdownMenuCheckboxItem data-slot="menubar-checkbox-item" {...props} />
}

function MenubarRadioGroup(props: React.ComponentProps<typeof DropdownMenuRadioGroup>) {
  return <DropdownMenuRadioGroup data-slot="menubar-radio-group" {...props} />
}

function MenubarRadioItem(props: React.ComponentProps<typeof DropdownMenuRadioItem>) {
  return <DropdownMenuRadioItem data-slot="menubar-radio-item" {...props} />
}

function MenubarLabel(props: React.ComponentProps<typeof DropdownMenuLabel>) {
  return <DropdownMenuLabel data-slot="menubar-label" {...props} />
}

function MenubarSeparator(props: React.ComponentProps<typeof DropdownMenuSeparator>) {
  return <DropdownMenuSeparator data-slot="menubar-separator" {...props} />
}

function MenubarSub(props: React.ComponentProps<typeof DropdownMenuSub>) {
  return <DropdownMenuSub data-slot="menubar-sub" {...props} />
}

function MenubarSubTrigger(props: React.ComponentProps<typeof DropdownMenuSubTrigger>) {
  return <DropdownMenuSubTrigger data-slot="menubar-sub-trigger" {...props} />
}

function MenubarSubContent(props: React.ComponentProps<typeof DropdownMenuSubContent>) {
  return <DropdownMenuSubContent data-slot="menubar-sub-content" {...props} />
}

export {
  Menubar,
  MenubarPortal,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarGroup,
  MenubarSeparator,
  MenubarLabel,
  MenubarItem,
  MenubarLinkItem,
  MenubarShortcut,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSub,
  MenubarSubTrigger,
  MenubarSubContent,
}
