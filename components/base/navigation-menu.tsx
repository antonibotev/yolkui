"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import { NavigationMenu as NavigationMenuPrimitive } from "@base-ui/react/navigation-menu"

import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// the line at 1.5px for the size drawn: 2.25 at 16px, 2.571 at 14, 3 at 12.

/**
 * cn() for a Base UI part, whose className may be a function of the part's state:
 * cn() would drop a function silently. Kept in this file, not lib/utils, so the
 * component installs into a project whose utils predate it.
 */
function mergeClassName<State>(base: string, className: string | ((state: State) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: State) => cn(base, className(state)) : cn(base, className)
}

// The row of links at the top of a site, where some items open a panel of more
// links, on Base UI NavigationMenu. shadcn's parts and names, so pasted code works.
// One panel serves every item: it moves and resizes as the pointer goes along the row.
//
//   <NavigationMenu>
//     <NavigationMenuList>
//       <NavigationMenuItem>
//         <NavigationMenuTrigger>Product</NavigationMenuTrigger>
//         <NavigationMenuContent>
//           <ul className="w-80">
//             <li><NavigationMenuLink href="/analytics">Analytics</NavigationMenuLink></li>
//           </ul>
//         </NavigationMenuContent>
//       </NavigationMenuItem>
//       <NavigationMenuItem>
//         <NavigationMenuLink href="/pricing" active>Pricing</NavigationMenuLink>
//       </NavigationMenuItem>
//     </NavigationMenuList>
//   </NavigationMenu>

type NavigationMenuSize = "xs" | "sm" | "default" | "lg"
type NavigationMenuOrientation = "horizontal" | "vertical"

const MenuContext = React.createContext<{
  size: NavigationMenuSize
  orientation: NavigationMenuOrientation
  /** A trigger tells the menu its id, so the panel can be named by the open one. */
  register: (value: unknown, id: string) => () => void
}>({
  size: "default",
  orientation: "horizontal",
  register: () => () => {},
})

// The id of the trigger whose panel is open, for the panel's name.
const PopupLabel = React.createContext<string | undefined>(undefined)

// The value of the item a trigger sits in.
const ItemValue = React.createContext<unknown>(undefined)

// Inside a second level that stays in its parent's panel (`inline`): its triggers are
// rows with no chevron, and its content fills the NavigationMenuPanel beside them.
const Inline = React.createContext(false)

// Whether a part sits inside a panel: a link there is a row of the panel, a link in
// the list is an item of the row; a menu there is a nested one (Base UI renders it
// as a div, so it takes no landmark name).
const InContent = React.createContext(false)

type PositionerPlacement = Pick<
  NavigationMenuPrimitive.Positioner.Props,
  "side" | "sideOffset" | "align" | "alignOffset" | "collisionPadding" | "positionMethod"
>

export interface NavigationMenuProps extends NavigationMenuPrimitive.Root.Props, PositionerPlacement {
  /** The height of the items in the row, as Button's: 28 · 32 · 36 · 40. */
  size?: NavigationMenuSize
  /**
   * For a menu inside a panel: its second level stays in that panel instead of
   * opening another one. Put a `NavigationMenuPanel` after the list and give the menu
   * a `defaultValue`, so one row is always chosen. The rows are a column: beside
   * their links from md up, above them on a phone.
   */
  inline?: boolean
}

/**
 * A `nav` landmark named "Main"; pass `aria-label` to translate it, or to tell two
 * menus on one page apart. It draws the panel itself: `align`, `side` and the
 * offsets place it (6 below the row, from the open item's start), and
 * `positionMethod="fixed"` keeps it with a header that does not scroll.
 */
function NavigationMenu({
  className,
  children,
  size = "default",
  inline = false,
  orientation: orientationProp,
  side,
  sideOffset,
  align,
  alignOffset,
  collisionPadding,
  positionMethod,
  value,
  defaultValue,
  onValueChange,
  ...props
}: NavigationMenuProps) {
  const nested = React.useContext(InContent)
  // A menu inside a panel is a submenu: a column of the panel's rows, each opening its
  // own panel beside it (Base UI's nested menu).
  const orientation = orientationProp ?? (nested ? "vertical" : "horizontal")
  // The item whose trigger names the panel, followed beside Base UI's own state,
  // which is not exposed. It keeps the last open item while the panel fades out, so
  // a closing panel is never a nameless landmark.
  const [named, setNamed] = React.useState<unknown>(value ?? defaultValue ?? null)
  if (value != null && value !== named) setNamed(value)
  const [triggerIds, setTriggerIds] = React.useState<Map<unknown, string>>(() => new Map())
  const register = React.useCallback((itemValue: unknown, id: string) => {
    setTriggerIds((ids) => new Map(ids).set(itemValue, id))
    return () =>
      setTriggerIds((ids) => {
        const next = new Map(ids)
        next.delete(itemValue)
        return next
      })
  }, [])
  const context = React.useMemo(() => ({ size, orientation, register }), [size, orientation, register])
  // Only when nothing else names it, and never on a nested menu (a div).
  const name =
    nested || props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined ? {} : { "aria-label": "Main" }
  return (
    <MenuContext.Provider value={context}>
      <NavigationMenuPrimitive.Root
        data-slot="navigation-menu"
        data-size={size}
        data-orientation={orientation}
        {...(nested ? { "data-nested": "" } : {})}
        {...(inline ? { "data-inline": "" } : {})}
        orientation={orientation}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next, details) => {
          onValueChange?.(next, details)
          if (!details.isCanceled && next != null) setNamed(next)
        }}
        className={mergeClassName(
          cn(
            "group/navigation-menu relative flex yk-navigation-menu",
            // Inline: the rows above their panel on a phone, beside it from md up.
            "data-inline:flex-col data-inline:md:flex-row",
          ),
          className,
        )}
        {...name}
        {...props}
      >
        {inline ? <Inline.Provider value={true}>{children}</Inline.Provider> : children}
        {!inline && (
          <PopupLabel.Provider value={named == null ? undefined : triggerIds.get(named)}>
            <NavigationMenuPositioner
              side={side ?? (orientation === "vertical" ? "inline-end" : "bottom")}
              // A submenu's panel touches its parent's edge (the row is 4 inside it), as
              // a submenu of our Dropdown.
              sideOffset={sideOffset ?? (nested ? 4 : undefined)}
              align={align}
              // Beside a vertical menu the panel's first link is level with its item (4
              // up, the panel's padding), as a submenu of our Dropdown.
              alignOffset={alignOffset ?? (orientation === "vertical" ? -4 : 0)}
              collisionPadding={collisionPadding}
              // "fixed" for a menu in a header that stays in place while the page scrolls.
              positionMethod={positionMethod}
              // Where there is no room beside a vertical menu (a phone), the panel goes
              // under its item instead of being squeezed (Base UI's default for this
              // popup never leaves the axis it was given).
              {...(orientation === "vertical" ? { collisionAvoidance: { side: "flip", align: "flip", fallbackAxisSide: "end" } as const } : {})}
            />
          </PopupLabel.Provider>
        )}
      </NavigationMenuPrimitive.Root>
    </MenuContext.Provider>
  )
}

function NavigationMenuList({ className, ...props }: NavigationMenuPrimitive.List.Props) {
  return (
    <NavigationMenuPrimitive.List
      data-slot="navigation-menu-list"
      className={mergeClassName(
        cn(
          // 8 apart (shadcn's row is 4): touching, an open item beside
          // the current page ran into one gray shape. A row too long for its place wraps
          // instead of pushing the page sideways.
          "flex min-w-0 list-none flex-wrap items-center yk-navigation-menu-list",
          // Inline: the column of rows sits above the panel on a phone and at its start
          // from md up, with a line between the two.
          "yk-navigation-menu-list-surface",
          "group-data-inline/navigation-menu:md:w-auto group-data-inline/navigation-menu:md:shrink-0 yk-navigation-menu-list-surface-wide",
          "forced-colors:group-data-inline/navigation-menu:border-[CanvasText]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function NavigationMenuItem({ className, value, ...props }: NavigationMenuPrimitive.Item.Props) {
  // Base UI makes up a value when none is given; ours is made here instead, so the
  // item's trigger can say which item it belongs to.
  const generated = React.useId()
  const itemValue = value ?? generated
  return (
    <ItemValue.Provider value={itemValue}>
      <NavigationMenuPrimitive.Item
        data-slot="navigation-menu-item"
        value={itemValue}
        className={mergeClassName("relative flex group-data-nested/navigation-menu:w-full", className)}
        {...props}
      />
    </ItemValue.Provider>
  )
}

// The gap, the padding and the icon (14 at xs and sm, 16 above) change between sizes.
// The side holding an icon (the chevron too) gets less padding, as Button.
const itemSizes: Record<NavigationMenuSize, string> = {
  xs: "yk-navigation-menu-item-sizes-xs",
  sm: "yk-navigation-menu-item-sizes-sm",
  default: "yk-navigation-menu-item-sizes-default",
  lg: "yk-navigation-menu-item-sizes-lg",
}

/**
 * The look of an item in the row: our ghost Button. A trigger and a link in the row
 * wear it already; it is exported for shadcn's markup
 * (`className={navigationMenuTriggerStyle()}`) and for a link outside the menu that
 * should match.
 */
function navigationMenuTriggerStyle({ size = "default", className }: { size?: NavigationMenuSize; className?: string } = {}) {
  return cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center yk-navigation-menu-trigger-style whitespace-nowrap",
    "yk-navigation-menu-trigger-style-text",
    "group-data-[orientation=vertical]/navigation-menu:w-full group-data-[orientation=vertical]/navigation-menu:justify-between",
    "yk-navigation-menu-trigger-style-icon [&_svg]:pointer-events-none [&_svg]:shrink-0",
    // After the icon's own size, so xs and sm shrink it to 14.
    itemSizes[size],
    // Under the pointer, while its panel is open, and on the current page (a link
    // with `active`): the gray --accent fill. Open is read from aria-expanded, not
    // Base UI's data-popup-open: a Tooltip around the trigger sets that too, and a
    // disabled trigger lit up and turned its chevron while its tooltip showed. The
    // chevron turned up tells an open item from the current page.
    "yk-navigation-menu-trigger-style-surface",
    "outline-none focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
    // Disabled stays focusable (Base UI's), so a Tooltip can say why.
    "aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
    // Forced colors: fills vanish, so the current page and the open item take the
    // system's selection colour, and a disabled one GrayText without the fade. It is
    // important, so the hover fill and text never replace it under the pointer.
    "forced-colors:data-active:bg-[Highlight]! forced-colors:data-active:text-[HighlightText]! forced-colors:data-active:forced-color-adjust-none",
    "forced-colors:aria-expanded:bg-[Highlight]! forced-colors:aria-expanded:text-[HighlightText]! forced-colors:aria-expanded:forced-color-adjust-none",
    "forced-colors:aria-disabled:text-[GrayText] forced-colors:aria-disabled:opacity-100",
    className,
  )
}

const panelLinkClassName = cn(
  // A title and a description, one above the other; with an icon, give it
  // `flex-row items-center gap-2`.
  "flex w-full min-w-0 flex-col yk-navigation-menu-panel-link",
  "yk-navigation-menu-panel-link-surface",
  // Offset 0, not the usual 2: the panel clips at its edge, 4 from the link, and an
  // outline 2 away would touch it.
  "outline-none focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring focus-visible:outline-solid",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 yk-navigation-menu-panel-link-icon",
  "yk-navigation-menu-panel-link-icon-color",
  "forced-colors:data-active:bg-[Highlight]! forced-colors:data-active:text-[HighlightText]! forced-colors:data-active:forced-color-adjust-none",
)

function ChevronDownIcon() {
  return (
    <svg
      data-slot="navigation-menu-trigger-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      // Turned up while its panel is open. In a vertical menu the panel opens beside
      // the item, so it points there (mirrored in RTL) and stays.
      className={cn(
        "yk-navigation-menu-trigger-icon",
      )}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

// The label is wrapped in a span when it is plain text: the padding reads
// `svg:last-child`, and CSS does not count a bare text node, so the chevron of a
// text-only trigger would also be its first child.
function wrapText(children: React.ReactNode) {
  return React.Children.map(children, (child) =>
    typeof child === "string" || typeof child === "number" ? <span>{child}</span> : child,
  )
}

/** An item that opens a panel: on hover, a click, Enter, Space or ArrowDown. */
function NavigationMenuTrigger({ className, children, id: idProp, ...props }: NavigationMenuPrimitive.Trigger.Props) {
  const { size, register } = React.useContext(MenuContext)
  const inContent = React.useContext(InContent)
  const itemValue = React.useContext(ItemValue)
  const inline = React.useContext(Inline)
  const generated = React.useId()
  const id = idProp ?? generated
  React.useEffect(() => register(itemValue, id), [register, itemValue, id])
  return (
    <NavigationMenuPrimitive.Trigger
      data-slot="navigation-menu-trigger"
      id={id}
      className={mergeClassName(
        cn(
          // In a panel (a submenu's trigger) it is a row of the panel, lit while its
          // own panel is open, with the chevron at the end.
          inContent
            ? cn(
                panelLinkClassName,
                "w-full cursor-pointer flex-row items-center justify-between yk-navigation-menu-trigger",
                "aria-disabled:cursor-not-allowed aria-disabled:opacity-60 yk-navigation-menu-trigger-icon-color",
                // Forced colors, as an item of the row: the open (or chosen) row takes
                // the selection colour, an inactive one GrayText without the fade.
                "forced-colors:aria-expanded:bg-[Highlight]! forced-colors:aria-expanded:text-[HighlightText]! forced-colors:aria-expanded:forced-color-adjust-none",
                "forced-colors:aria-disabled:text-[GrayText] forced-colors:aria-disabled:opacity-100",
              )
            : navigationMenuTriggerStyle({ size }),
          "group/navigation-menu-trigger",
        ),
        className,
      )}
      {...props}
    >
      {wrapText(children)}
      {/* An inline row opens nothing beside it, so it has no chevron: the fill of the
          chosen row is the sign (Base UI's inline rows have none either). */}
      {!inline && <ChevronDownIcon />}
    </NavigationMenuPrimitive.Trigger>
  )
}

// What the panel shows for its item. Give the list inside a width (`w-80`, a grid);
// the panel takes its size and animates to the next item's.
function NavigationMenuContent({ className, children, ...props }: NavigationMenuPrimitive.Content.Props) {
  const inline = React.useContext(Inline)
  if (inline) {
    return (
      <NavigationMenuPrimitive.Content
        data-slot="navigation-menu-content"
        className={mergeClassName(
          // Fills the NavigationMenuPanel; the parent panel already has the padding
          // and the size limits. One row's links fade out as the next fade in.
          cn(
            "w-full min-w-0 yk-navigation-menu-content",
            "yk-navigation-menu-content-motion motion-reduce:transition-none",
            "yk-navigation-menu-content-closed",
          ),
          className,
        )}
        {...props}
      >
        <InContent.Provider value={true}>
          <Inline.Provider value={false}>{children}</Inline.Provider>
        </InContent.Provider>
      </NavigationMenuPrimitive.Content>
    )
  }
  return (
    <NavigationMenuPrimitive.Content
      data-slot="navigation-menu-content"
      className={mergeClassName(
        cn(
          // Never wider than the screen less the 8 kept at each side, never taller than
          // the room under the row: a long panel scrolls inside itself.
          "h-full max-h-(--available-height) w-max max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain yk-navigation-menu-content-space",
          // 16px on phones, 14px from md up, as every list of ours.
          "yk-navigation-menu-content",
          // Going from one item to the next, the old content leaves toward where the
          // pointer came from and the new one arrives from the other side.
          "yk-navigation-menu-content-slide motion-reduce:transition-none",
          "yk-navigation-menu-content-closed",
          "data-starting-style:data-[activation-direction=left]:-translate-x-1/2 data-starting-style:data-[activation-direction=right]:translate-x-1/2",
          "data-ending-style:data-[activation-direction=left]:translate-x-1/2 data-ending-style:data-[activation-direction=right]:-translate-x-1/2",
        ),
        className,
      )}
      {...props}
    >
      <InContent.Provider value={true}>
        <Inline.Provider value={false}>{children}</Inline.Provider>
      </InContent.Provider>
    </NavigationMenuPrimitive.Content>
  )
}

/**
 * Where an `inline` menu shows the links of its chosen row: beside the rows from md
 * up, under them on a phone. Base UI's Viewport without a popup around it.
 */
function NavigationMenuPanel({ className, ...props }: NavigationMenuPrimitive.Viewport.Props) {
  return (
    <NavigationMenuPrimitive.Viewport
      data-slot="navigation-menu-panel"
      className={mergeClassName("relative min-w-0 flex-1 overflow-hidden yk-navigation-menu-panel", className)}
      {...props}
    />
  )
}

// The panel: the surface of our menus (--popover, a hairline, the popup shadow, 8
// outside and links 4 inside), no arrow. One for the whole menu; Base UI moves it
// under the open item and gives it that item's content size.
function NavigationMenuPositioner({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  collisionPadding = 8,
  style,
  ...props
}: NavigationMenuPrimitive.Positioner.Props) {
  // The strip that covers the gap between the item and the panel is as deep as the
  // gap, whatever `sideOffset` is passed.
  const gap = { "--navigation-menu-gap": `${typeof sideOffset === "number" ? sideOffset : 6}px` } as React.CSSProperties
  // The panel is portaled to the body, out of a box that sets dir="rtl", so it takes
  // the direction from Base UI's DirectionProvider: without it the panel lined up
  // with the item's left edge and its text read left to right. Only set for RTL, so
  // an app with dir on <html> and no provider is left alone.
  const labelledBy = React.useContext(PopupLabel)
  const direction = useDirection()
  const dir = direction === "rtl" ? { dir: "rtl" as const } : {}
  return (
    <NavigationMenuPrimitive.Portal>
      <NavigationMenuPrimitive.Positioner
        {...dir}
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        style={typeof style === "function" ? (state) => ({ ...gap, ...style(state) }) : { ...gap, ...style }}
        className={mergeClassName(
          cn(
            "isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) outline-none",
            "yk-navigation-menu-positioner motion-reduce:transition-none",
            // The gap between the row and the panel belongs to the panel, so the
            // pointer crossing it never closes the menu.
            "before:absolute before:content-['']",
            "data-[side=bottom]:before:inset-x-0 data-[side=bottom]:before:bottom-full data-[side=bottom]:before:h-(--navigation-menu-gap)",
            "data-[side=top]:before:inset-x-0 data-[side=top]:before:top-full data-[side=top]:before:h-(--navigation-menu-gap)",
            "data-[side=left]:before:inset-y-0 data-[side=left]:before:left-full data-[side=left]:before:w-(--navigation-menu-gap)",
            "data-[side=right]:before:inset-y-0 data-[side=right]:before:right-full data-[side=right]:before:w-(--navigation-menu-gap)",
            "data-[side=inline-start]:before:inset-y-0 data-[side=inline-start]:before:start-full data-[side=inline-start]:before:w-(--navigation-menu-gap)",
            "data-[side=inline-end]:before:inset-y-0 data-[side=inline-end]:before:end-full data-[side=inline-end]:before:w-(--navigation-menu-gap)",
          ),
          className,
        )}
        {...props}
      >
        <NavigationMenuPrimitive.Popup
          data-slot="navigation-menu-popup"
          // Base UI's nav, named by the trigger that opened it ("Product"): unnamed,
          // it was a second anonymous landmark, and with a submenu open there were
          // two of them (axe: landmark-unique). A div would leave the panel outside
          // every landmark (axe: region), since it is portaled to the body.
          aria-labelledby={labelledBy}
          className={cn(
            "relative h-(--popup-height) max-h-(--available-height) w-(--popup-width) origin-(--transform-origin)",
            "yk-navigation-menu-popup",
            "motion-reduce:transition-none",
            "outline-none forced-colors:border forced-colors:border-[CanvasText]",
          )}
        >
          <NavigationMenuPrimitive.Viewport
            data-slot="navigation-menu-viewport"
            className="relative size-full overflow-hidden yk-navigation-menu-viewport"
          />
        </NavigationMenuPrimitive.Popup>
      </NavigationMenuPrimitive.Positioner>
    </NavigationMenuPrimitive.Portal>
  )
}

/**
 * A link: in the row it looks like the other items, in a panel it is a row of the
 * panel. `active` marks the current page (`aria-current="page"` and the gray fill).
 * With a router, render its link: `render={<Link href="/pricing" />}`. A link in a
 * panel closes the menu on a click, so a client-side route change does not leave it
 * open over the next page.
 */
function NavigationMenuLink({ className, closeOnClick, ...props }: NavigationMenuPrimitive.Link.Props) {
  const { size } = React.useContext(MenuContext)
  const inContent = React.useContext(InContent)
  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      closeOnClick={closeOnClick ?? inContent}
      className={mergeClassName(inContent ? panelLinkClassName : navigationMenuTriggerStyle({ size }), className)}
      {...props}
    />
  )
}

/**
 * Accepted for shadcn's markup and draws nothing: our panel has no arrow (the lit
 * item says which one it belongs to).
 */
function NavigationMenuIndicator(props: React.ComponentProps<"div">) {
  void props
  return null
}

export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuPanel,
  NavigationMenuPositioner,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
}
