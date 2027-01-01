"use client"

import * as React from "react"
import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu"
import { useDirection } from "@base-ui/react/direction-provider"

import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// the line at 1.5px for the size drawn: 2.25 at 16px, 2.571 at 14, 3 at 12.

/**
 * cn() for a Base UI part, whose className may be a function of the part's state
 * (`className={(state) => state.checked ? "…" : "…"}`): cn() would drop a function
 * silently. Kept in this file, not lib/utils, so the component installs into a
 * project whose utils predate it.
 */
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

// A menu of actions on whatever was right-clicked, on Base UI Context Menu. shadcn's
// parts and names, so pasted code works; the popup and its rows are Dropdown Menu's
// (copied, so the file installs alone; tests/context-menu.test.tsx keeps the two
// alike). It opens on a right click, a 500ms long press on touch, and Shift+F10 or the
// Menu key on a focused element inside the area.
//
//   <ContextMenu>
//     <ContextMenuTrigger className="…">Right-click here</ContextMenuTrigger>
//     <ContextMenuContent>
//       <ContextMenuItem>Rename <ContextMenuShortcut>F2</ContextMenuShortcut></ContextMenuItem>
//       <ContextMenuSeparator />
//       <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
//     </ContextMenuContent>
//   </ContextMenu>

// Whether the menu was opened from the keyboard (Shift+F10, the Menu key): the browser
// fires contextmenu with no pointer pressed. Base UI opens every context menu as a
// pointer does, with focus on the popup and no item lit (mui/base-ui#6157); the
// WAI-ARIA menu pattern puts focus on the first item when a menu opens from the
// keyboard, as a Dropdown Menu does.
const KeyboardOpen = React.createContext<React.RefObject<boolean> | null>(null)

// Closes the menu on Tab. Base UI's context menu is modal, so Tab stayed in it while
// Shift+Tab closed it; the WAI-ARIA menu pattern closes on both, focus going back to
// the area. Base UI does the same from its release after 1.9 (mui/base-ui#6072).
type Actions = ContextMenuPrimitive.Root.Props["actionsRef"]
const MenuActions = React.createContext<Actions>(undefined)

function ContextMenu({ actionsRef, ...props }: ContextMenuPrimitive.Root.Props) {
  const keyboardOpenRef = React.useRef(false)
  const ownActionsRef = React.useRef<ContextMenuPrimitive.Root.Actions | null>(null)
  const actions = actionsRef ?? ownActionsRef
  return (
    <KeyboardOpen.Provider value={keyboardOpenRef}>
      <MenuActions.Provider value={actions}>
        <ContextMenuPrimitive.Root actionsRef={actions} {...props} />
      </MenuActions.Provider>
    </KeyboardOpen.Provider>
  )
}

function ContextMenuPortal(props: ContextMenuPrimitive.Portal.Props) {
  return <ContextMenuPrimitive.Portal data-slot="context-menu-portal" {...props} />
}

// The area that opens the menu: a div, unstyled, and nothing changes on it while the
// menu is open, as Base UI's and shadcn's. Base UI sets
// data-popup-open on it, for an app that wants the row lit. A ring was ruled out: it
// would read as our focus outline.
// On touch it never selects text: a long press on a word would select it, and the
// menu opened over the selection's handles. Touch only (pointer: coarse), so text in
// the area stays selectable with a mouse. Base UI already turns off iOS's callout.
// data-slot only on its own div: on a rendered component it would replace that
// component's slot, which its parent's selectors read (Tooltip's lesson).
function ContextMenuTrigger({ className, onPointerDown, onContextMenu, ...props }: ContextMenuPrimitive.Trigger.Props) {
  const slot = props.render ? {} : { "data-slot": "context-menu-trigger" }
  const keyboardOpenRef = React.useContext(KeyboardOpen)
  // From a key the browser fires contextmenu with no pointer held and button 0. A right
  // click says button 2 (on Windows it comes after the button is let go); a Ctrl-click
  // on a Mac and a long press come while the pointer is still down.
  const heldRef = React.useRef(false)
  return (
    <ContextMenuPrimitive.Trigger
      {...slot}
      className={mergeClassName("[@media(pointer:coarse)]:select-none", className)}
      onPointerDown={(event) => {
        heldRef.current = true
        const release = () => {
          heldRef.current = false
        }
        event.currentTarget.ownerDocument.addEventListener("pointerup", release, { once: true, capture: true })
        event.currentTarget.ownerDocument.addEventListener("pointercancel", release, { once: true, capture: true })
        onPointerDown?.(event)
      }}
      onContextMenu={(event) => {
        if (keyboardOpenRef) keyboardOpenRef.current = event.button !== 2 && !heldRef.current
        onContextMenu?.(event)
      }}
      {...props}
    />
  )
}

// The unnamed-menu warning is said once per page load, not on every opening.
let warnedNoName = false

/**
 * Development only: inside the popup, warns when nothing names the menu. A Dropdown
 * Menu is named by its button; a context menu has none, so a reader says only "menu".
 */
function NameWarning({ popupRef }: { popupRef: React.RefObject<HTMLDivElement | null> }) {
  React.useEffect(() => {
    const popup = popupRef.current
    if (process.env.NODE_ENV === "production" || warnedNoName || !popup) return
    if (popup.getAttribute("aria-label")?.trim() || popup.getAttribute("aria-labelledby")) return
    warnedNoName = true
    console.warn(
      'YolkUI ContextMenuContent: the menu has no name, so a screen reader says only "menu". Give it an aria-label that says what it acts on (aria-label="Q3 report.pdf").',
      popup,
    )
  }, [popupRef])
  return null
}

/** Inside the popup: on a keyboard open, moves focus to the first item once Base UI has focused the popup. */
function FocusFirstItem({ popupRef }: { popupRef: React.RefObject<HTMLDivElement | null> }) {
  const keyboardOpenRef = React.useContext(KeyboardOpen)
  React.useEffect(() => {
    if (!keyboardOpenRef?.current) return
    keyboardOpenRef.current = false
    const frame = requestAnimationFrame(() => {
      popupRef.current?.querySelector<HTMLElement>("[role=menuitem],[role=menuitemcheckbox],[role=menuitemradio]")?.focus()
    })
    return () => cancelAnimationFrame(frame)
  }, [keyboardOpenRef, popupRef])
  return null
}

// The popup, shared by the menu and its submenus.
const popupClassName = cn(
  // Never wider or taller than the room the viewport leaves; scrolls when taller.
  "relative flex max-h-(--available-height) max-w-(--available-width) min-w-40 flex-col overflow-y-auto overscroll-contain",
  "rounded-lg bg-popover p-1 text-popover-foreground",
  "shadow-(--popover-shadow) ring-1 ring-hairline",
  // On dark --accent (the highlight) sits half a step above --popover and barely
  // shows; the menu points it at --muted, a full step above, as Select's list.
  "dark:[--accent:var(--muted)]",
  // 16px on phones, 14px from md up, as every field and list of ours.
  "font-sans text-body md:text-body-sm",
  // Opens with a 150ms fade and scale from 95%, as Tooltip and Select.
  "origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out",
  "data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
  "motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:scale-100",
  // While it closes it stops scrolling, so a drawn scrollbar (Windows) never shrinks
  // and fades with it (shadcn's).
  "data-closed:overflow-hidden",
  "outline-none forced-colors:border forced-colors:border-[CanvasText]",
)

type ContextMenuContentProps = ContextMenuPrimitive.Popup.Props &
  Pick<ContextMenuPrimitive.Positioner.Props, "side" | "sideOffset" | "align" | "alignOffset" | "collisionPadding">

// At the pointer, Base UI's placement left as it is: the menu's corner 2px from the
// pointer, its first row level with it, flipping near the screen's edge. Its side and
// offsets are passed only when given, since Base UI keeps that placement only while
// no side is set. A keyboard open uses the point the browser gives (to be measured in
// Chrome, Safari and Firefox).
function ContextMenuContent({ className, collisionPadding = 8, ref, children, onKeyDown, ...props }: ContextMenuContentProps) {
  const actionsRef = React.useContext(MenuActions)
  // Portaled into <body>: Floating UI reads start and end from the positioner's own
  // direction, so inside an RTL box on an LTR page align="start" took the trigger's
  // left edge. DirectionProvider's direction goes on it, only
  // for RTL, as Navigation Menu's and Popover's.
  const rtl = useDirection() === "rtl" ? { dir: "rtl" as const } : {}
  const { side, sideOffset, align, alignOffset, ...popupProps } = props
  const popupRef = React.useRef<HTMLDivElement | null>(null)
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      popupRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )
  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Positioner
        {...rtl}
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        className="isolate z-50 outline-none"
      >
        <ContextMenuPrimitive.Popup
          ref={setRef}
          data-slot="context-menu-content"
          className={mergeClassName(popupClassName, className)}
          onKeyDown={(event) => {
            onKeyDown?.(event)
            // A submenu's keys reach here too (React events pass through its portal).
            if (event.key !== "Tab" || event.defaultPrevented) return
            event.preventDefault()
            actionsRef?.current?.close()
          }}
          {...popupProps}
        >
          {children}
          <FocusFirstItem popupRef={popupRef} />
          <NameWarning popupRef={popupRef} />
        </ContextMenuPrimitive.Popup>
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPrimitive.Portal>
  )
}

// Whether a label sits inside a group: Base UI's GroupLabel throws outside one, and
// shadcn's markup often puts a label straight in the content.
const InGroup = React.createContext(false)

// The loose-label warning is said once per page load, not on every opening of a menu.
let warnedLooseLabel = false

function ContextMenuGroup(props: ContextMenuPrimitive.Group.Props) {
  return (
    <InGroup.Provider value={true}>
      <ContextMenuPrimitive.Group data-slot="context-menu-group" {...props} />
    </InGroup.Provider>
  )
}

const labelClassName =
  "flex min-h-7 items-center px-2 py-1.5 text-caption font-medium text-muted-foreground select-none data-inset:ps-8 md:data-inset:ps-7.5"

// Inside a group (or a radio group) it names the group (Base UI's GroupLabel); outside
// one it is a heading to the eye only, aria-hidden as Base UI's label is: a menu holds
// items, groups and separators, nothing else.
function ContextMenuLabel({ className, inset, ...props }: React.ComponentProps<"div"> & { inset?: boolean }) {
  const inGroup = React.useContext(InGroup)
  // Outside a group nothing names, so a screen reader never hears it (arrow keys pass
  // over it, and ARIA expects no loose text in a menu). It still shows, so say so in
  // development, as the unnamed-control warnings do. The fix is markup, not code.
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production" || inGroup || warnedLooseLabel) return
    warnedLooseLabel = true
    console.warn(
      "YolkUI ContextMenuLabel: it is outside a ContextMenuGroup, so screen readers never hear it. Wrap it and the items it heads in <ContextMenuGroup>; the label then names the group.",
    )
  }, [inGroup])
  const common = {
    "data-slot": "context-menu-label",
    "data-inset": inset ? "" : undefined,
    className: cn(labelClassName, className),
  }
  if (inGroup) return <ContextMenuPrimitive.GroupLabel {...common} {...props} />
  return <div aria-hidden="true" {...common} {...props} />
}

const itemClassName = cn(
  // At least 32 high, growing when a label too long for the screen wraps to a second
  // line (a fixed h-8 let it spill onto the next row). py-1, not 1.5: the 16px phone
  // text (24 line) plus 8 is still 32, so a short row is 32 everywhere.
  "relative flex min-h-8 w-full min-w-0 cursor-default items-center gap-2 rounded-sm px-2 py-1 outline-none select-none",
  // The highlighted item (pointer or arrow keys) takes --accent, Button's ghost hover.
  // A submenu's row stays lit while its menu is open.
  "data-highlighted:bg-accent data-popup-open:bg-accent",
  // Leave room for an icon the row has not got, so its text lines up with the others.
  "data-inset:ps-8 md:data-inset:ps-7.5",
  // Icons: muted, at the start, the size a Button of the row's height gives them: 14px
  // beside the 14px text from md up, as a 32 Button, and 16px beside the 16px phone text.
  // An icon that sets its own size or colour keeps it.
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] md:[&_svg:not([class*='size-'])]:size-3.5 md:[&_svg:not([class*='size-'])]:[stroke-width:2.571]",
  "[&_svg:not([class*='text-'])]:text-muted-foreground",
  // Disabled stays focusable (Base UI's), fades as everywhere and does nothing.
  "data-disabled:cursor-not-allowed data-disabled:opacity-60",
  // Forced colors: the highlighted item is the system's selection colour.
  "forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText] forced-colors:data-highlighted:forced-color-adjust-none",
  // Important: the muted icon colour above is as specific and comes later in the stylesheet.
  "forced-colors:data-highlighted:[&_svg]:text-[HighlightText]!",
  "forced-colors:data-disabled:text-[GrayText] forced-colors:data-disabled:opacity-100",
)

// Key names a shortcut's symbols stand for, for aria-keyshortcuts.
const KEY_NAMES: Record<string, string> = {
  "⌘": "Meta",
  "⇧": "Shift",
  "⌥": "Alt",
  "⌃": "Control",
  "⌫": "Backspace",
  "⌦": "Delete",
  "⏎": "Enter",
  "↵": "Enter",
  "⎋": "Escape",
  "⇥": "Tab",
  "↑": "ArrowUp",
  "↓": "ArrowDown",
  "←": "ArrowLeft",
  "→": "ArrowRight",
  Cmd: "Meta",
  Ctrl: "Control",
  Option: "Alt",
  Opt: "Alt",
  Esc: "Escape",
  Del: "Delete",
}

/** "⇧⌘P" → ["⇧", "⌘", "P"]; "Ctrl+Shift+K" and "Ctrl Shift K" → ["Ctrl", "Shift", "K"]; "F2" → ["F2"]. */
function splitKeys(shortcut: string): string[] {
  const trimmed = shortcut.trim()
  if (/[+\s]/.test(trimmed) && trimmed.length > 1) return trimmed.split(/\s*\+\s*|\s+/).filter(Boolean)
  // Symbols are one key each; a run of letters or digits after them is one key.
  return trimmed.match(/[⌘⇧⌥⌃⌫⌦⏎↵⎋⇥↑↓←→]|[^⌘⇧⌥⌃⌫⌦⏎↵⎋⇥↑↓←→]+/g) ?? []
}

function keyShortcutsOf(shortcut: string) {
  return splitKeys(shortcut)
    .map((key) => KEY_NAMES[key] ?? (key.length === 1 ? key.toUpperCase() : key))
    .join("+")
}

/**
 * Puts the keys of the shortcut a row draws into the row's aria-keyshortcuts. It
 * reads the row once it is in the page, not its React children: children that come
 * from a server component are references, so none of them would compare equal to
 * ContextMenuShortcut and the keys would never reach a screen reader.
 */
function useKeyShortcuts(rowRef: React.RefObject<HTMLElement | null>, given: string | undefined) {
  React.useEffect(() => {
    const row = rowRef.current
    if (!row || given !== undefined) return
    const text = row.querySelector("[data-shortcut]")?.textContent?.trim()
    if (text) row.setAttribute("aria-keyshortcuts", keyShortcutsOf(text))
    else row.removeAttribute("aria-keyshortcuts")
  })
}

export interface ContextMenuItemProps extends ContextMenuPrimitive.Item.Props {
  /** Leaves room for an icon, so a row without one lines up with rows that have one. */
  inset?: boolean
  /** destructive: red text and icon; the highlight stays the usual gray. */
  variant?: "default" | "destructive"
}

function ContextMenuItem({
  className,
  inset,
  variant = "default",
  children,
  "aria-keyshortcuts": ariaKeyShortcuts,
  ref,
  ...props
}: ContextMenuItemProps & { ref?: React.Ref<HTMLDivElement> }) {
  const rowRef = React.useRef<HTMLDivElement | null>(null)
  useKeyShortcuts(rowRef, ariaKeyShortcuts)
  // Our ref reads the row for its shortcut; the caller's ref still gets it.
  const mergedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      rowRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node
    },
    [ref],
  )
  return (
    <ContextMenuPrimitive.Item
      ref={mergedRef}
      data-slot="context-menu-item"
      data-inset={inset ? "" : undefined}
      data-variant={variant}
      {...(ariaKeyShortcuts !== undefined ? { "aria-keyshortcuts": ariaKeyShortcuts } : {})}
      className={mergeClassName(
        cn(
          itemClassName,
          // Red text and icon at rest and lit; the highlight is every row's gray, so
          // the menu has one hover. Rose-700 on gray-100 and rose-400 on gray-800 both
          // clear 4.5:1 (tests/contrast.test.ts).
          "data-[variant=destructive]:text-destructive data-[variant=destructive]:[&_svg:not([class*='text-'])]:text-destructive",
        ),
        className,
      )}
      {...props}
    >
      {children}
    </ContextMenuPrimitive.Item>
  )
}

export interface ContextMenuLinkItemProps extends ContextMenuPrimitive.LinkItem.Props {
  /** Leaves room for an icon, so a row without one lines up with rows that have one. */
  inset?: boolean
}

// A link that goes somewhere (a page, a section, another site): a real <a>, so
// Cmd/Ctrl-click, middle-click and "Open in new tab" work, which an item with an
// onClick cannot do. Base UI's LinkItem; shadcn has none. It looks like an item.
// Closes the menu on a click (Base UI keeps it open by default), so a client-side
// route change (`render={<Link href="/profile" />}`) does not leave it open over the
// next page.
function ContextMenuLinkItem({
  className,
  inset,
  closeOnClick = true,
  children,
  "aria-keyshortcuts": ariaKeyShortcuts,
  ref,
  ...props
}: ContextMenuLinkItemProps & { ref?: React.Ref<HTMLAnchorElement> }) {
  const rowRef = React.useRef<HTMLAnchorElement | null>(null)
  useKeyShortcuts(rowRef, ariaKeyShortcuts)
  // Our ref reads the row for its shortcut; the caller's ref still gets it.
  const mergedRef = React.useCallback(
    (node: HTMLAnchorElement | null) => {
      rowRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLAnchorElement | null>).current = node
    },
    [ref],
  )
  return (
    <ContextMenuPrimitive.LinkItem
      ref={mergedRef}
      data-slot="context-menu-link-item"
      data-inset={inset ? "" : undefined}
      {...(ariaKeyShortcuts !== undefined ? { "aria-keyshortcuts": ariaKeyShortcuts } : {})}
      closeOnClick={closeOnClick}
      className={mergeClassName(itemClassName, className)}
      {...props}
    >
      {children}
    </ContextMenuPrimitive.LinkItem>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9 18 6-6-6-6" />
    </svg>
  )
}

// The check and the radio dot sit in a column at the start (the icon's size), as in macOS, Windows,
// Radix and shadcn: the state reads first and the checks
// line up down the edge. The slot is always there, so the text never moves when it is
// checked; give plain items beside them inset, so every label starts on one line.
// Select keeps its check at the end (it marks the chosen value, not a setting), as
// shadcn's does.
const indicatorSlot = "flex size-4 md:size-3.5 shrink-0 items-center justify-center text-popover-foreground"

export interface ContextMenuCheckboxItemProps extends ContextMenuPrimitive.CheckboxItem.Props {
  /**
   * Accepted for shadcn's markup and ignored: the item's own indicator column already
   * lines its text up with inset rows, so inset would push it 24px further in.
   */
  inset?: boolean
}

// Stays open on a click (Base UI's default), so several can be toggled in a row.
function ContextMenuCheckboxItem({ className, inset, children, ...props }: ContextMenuCheckboxItemProps) {
  void inset // taken off the props so it never reaches the DOM; ignored (see the prop)
  return (
    <ContextMenuPrimitive.CheckboxItem
      data-slot="context-menu-checkbox-item"
      className={mergeClassName(itemClassName, className)}
      {...props}
    >
      <span className={indicatorSlot}>
        <ContextMenuPrimitive.CheckboxItemIndicator
          data-slot="context-menu-checkbox-item-indicator"
          className="flex [&_svg]:text-current forced-colors:in-data-highlighted:text-[HighlightText]"
        >
          <CheckIcon />
        </ContextMenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.CheckboxItem>
  )
}

function ContextMenuRadioGroup(props: ContextMenuPrimitive.RadioGroup.Props) {
  return (
    <InGroup.Provider value={true}>
      <ContextMenuPrimitive.RadioGroup data-slot="context-menu-radio-group" {...props} />
    </InGroup.Provider>
  )
}

export interface ContextMenuRadioItemProps extends ContextMenuPrimitive.RadioItem.Props {
  /**
   * Accepted for shadcn's markup and ignored: the item's own indicator column already
   * lines its text up with inset rows, so inset would push it 24px further in.
   */
  inset?: boolean
}

function ContextMenuRadioItem({ className, inset, children, ...props }: ContextMenuRadioItemProps) {
  void inset // taken off the props so it never reaches the DOM; ignored (see the prop)
  return (
    <ContextMenuPrimitive.RadioItem
      data-slot="context-menu-radio-item"
      className={mergeClassName(itemClassName, className)}
      {...props}
    >
      <span className={indicatorSlot}>
        <ContextMenuPrimitive.RadioItemIndicator
          data-slot="context-menu-radio-item-indicator"
          // A 6px dot, Radio's, in the text colour.
          className="size-1.5 rounded-full bg-current forced-colors:bg-[CanvasText] forced-colors:in-data-highlighted:bg-[HighlightText]"
        />
      </span>
      {children}
    </ContextMenuPrimitive.RadioItem>
  )
}

function ContextMenuSeparator({ className, ...props }: ContextMenuPrimitive.Separator.Props) {
  return (
    <ContextMenuPrimitive.Separator
      data-slot="context-menu-separator"
      className={mergeClassName("pointer-events-none -mx-1 my-1 h-px shrink-0 bg-border forced-colors:bg-[CanvasText]", className)}
      {...props}
    />
  )
}

// The keys at the end of the row, in one plain Kbd: with no fill of its own it looks
// the same on a lit row. The keys read left to right in a
// right-to-left menu too (⌘D, never D⌘).
// Hidden from assistive technology: the item carries the keys as aria-keyshortcuts
// instead, so a screen reader never reads "command D" as text.
function ContextMenuShortcut({ className, children, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="context-menu-shortcut"
      data-shortcut=""
      aria-hidden="true"
      className={cn("ms-auto inline-flex shrink-0 ps-2", className)}
      {...props}
    >
      <Kbd variant="plain" dir="ltr" className="forced-colors:in-data-highlighted:text-[HighlightText]">
        {children}
      </Kbd>
    </span>
  )
}

function ContextMenuSub(props: ContextMenuPrimitive.SubmenuRoot.Props) {
  return <ContextMenuPrimitive.SubmenuRoot {...props} />
}

export interface ContextMenuSubTriggerProps extends ContextMenuPrimitive.SubmenuTrigger.Props {
  inset?: boolean
}

// A row with a chevron at the end (mirrored in RTL); it stays lit while its menu is open.
function ContextMenuSubTrigger({ className, inset, children, ...props }: ContextMenuSubTriggerProps) {
  return (
    <ContextMenuPrimitive.SubmenuTrigger
      data-slot="context-menu-sub-trigger"
      data-inset={inset ? "" : undefined}
      className={mergeClassName(itemClassName, className)}
      {...props}
    >
      {children}
      <span className="ms-auto flex rtl:-scale-x-100">
        <ChevronRightIcon />
      </span>
    </ContextMenuPrimitive.SubmenuTrigger>
  )
}

// Beside its row, touching the menu's edge (the row is 4 inside it), its first item
// level with the row (4 up, the popup's padding).
function ContextMenuSubContent({
  className,
  side = "inline-end",
  sideOffset = 4,
  align = "start",
  alignOffset = -4,
  collisionPadding = 8,
  ...props
}: ContextMenuContentProps) {
  // Portaled into <body>: Floating UI reads start and end from the positioner's own
  // direction, so inside an RTL box on an LTR page align="start" took the trigger's
  // left edge. DirectionProvider's direction goes on it, only
  // for RTL, as Navigation Menu's and Popover's.
  const rtl = useDirection() === "rtl" ? { dir: "rtl" as const } : {}
  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Positioner
        {...rtl}
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        className="isolate z-50 outline-none"
      >
        <ContextMenuPrimitive.Popup data-slot="context-menu-sub-content" className={mergeClassName(popupClassName, className)} {...props} />
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPrimitive.Portal>
  )
}

export {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuLinkItem,
  ContextMenuPortal,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
}
export type { ContextMenuContentProps }
