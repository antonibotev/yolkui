"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { useRender } from "@base-ui/react/use-render"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { Tooltip, TooltipContent, TooltipProvider, type TooltipContentProps } from "@/components/ui/tooltip"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// a 1.5px line below 24px, so an icon you add from lucide-react matches.

// The panel of navigation beside an app's pages. On a wide screen it sits at the
// edge and collapses, off the screen or to a rail of icons; below 768px it opens
// over the page as a Sheet. shadcn's parts, names, props and data-slots, so pasted
// code works.
//
//   <SidebarProvider>
//     <Sidebar>
//       <SidebarContent>
//         <SidebarGroup>
//           <SidebarGroupLabel>Workspace</SidebarGroupLabel>
//           <SidebarMenu>
//             <SidebarMenuItem>
//               <SidebarMenuButton isActive render={<a href="/inbox" />}>
//                 <Inbox />
//                 <span>Inbox</span>
//               </SidebarMenuButton>
//             </SidebarMenuItem>
//           </SidebarMenu>
//         </SidebarGroup>
//       </SidebarContent>
//     </Sidebar>
//     <SidebarInset>
//       <SidebarTrigger />
//       {children}
//     </SidebarInset>
//   </SidebarProvider>

const SIDEBAR_WIDTH = "16rem"
const SIDEBAR_WIDTH_MOBILE = "18rem"
const SIDEBAR_WIDTH_ICON = "3rem"
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
// Tailwind's md is 768px: below it the sidebar is a Sheet. The CSS (hidden md:block)
// and this query must name the same width.
const MOBILE_QUERY = "(max-width: 767px)"

function subscribeToMobile(onChange: () => void) {
  const query = window.matchMedia(MOBILE_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/**
 * True below 768px. A server cannot know the width, so it renders the wide layout,
 * which CSS hides on a phone until the page hydrates.
 */
function useIsMobile() {
  return React.useSyncExternalStore(
    subscribeToMobile,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  )
}

type SidebarContextProps = {
  state: "expanded" | "collapsed"
  open: boolean
  setOpen: (open: boolean | ((open: boolean) => boolean)) => void
  openMobile: boolean
  setOpenMobile: (open: boolean | ((open: boolean) => boolean)) => void
  isMobile: boolean
  toggleSidebar: () => void
}

const SidebarContext = React.createContext<SidebarContextProps | null>(null)
/** The key that toggles the sidebar with ⌘ or Ctrl, for the trigger to announce. */
const ShortcutContext = React.createContext<string | false>(false)
/** The side of the screen the sidebar is on, so a rail tooltip opens away from it. */
const SideContext = React.createContext<"left" | "right">("left")

/** The sidebar's state and how to change it, anywhere inside a SidebarProvider. */
function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.")
  }
  return context
}

type SidebarProviderProps = React.ComponentProps<"div"> & {
  /** Open at first, when your code does not hold the state. True by default. */
  defaultOpen?: boolean
  /** Whether the sidebar is open, when your code holds the state. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * The key that toggles the sidebar together with ⌘ (macOS) or Ctrl. "b" by
   * default; false turns the shortcut off.
   */
  keyboardShortcut?: string | false
  /**
   * Writes the state to a cookie of this name on every change ("true" or "false",
   * kept a week), so a server can read it and render the same state. No cookie by
   * default.
   */
  cookieName?: string
}

/**
 * Holds the state and wraps the page: the sidebar and the content beside it. Set
 * the widths with --sidebar-width, --sidebar-width-icon and --sidebar-width-mobile
 * in style.
 */
function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  keyboardShortcut = "b",
  cookieName,
  className,
  style,
  children,
  ...props
}: SidebarProviderProps) {
  const isMobile = useIsMobile()
  const [openMobile, setOpenMobile] = React.useState(false)
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen)
  const open = openProp ?? ownOpen

  const setOpen = React.useCallback(
    (value: boolean | ((open: boolean) => boolean)) => {
      const next = typeof value === "function" ? value(open) : value
      if (onOpenChange) {
        onOpenChange(next)
      } else {
        setOwnOpen(next)
      }
      if (cookieName) {
        document.cookie = `${cookieName}=${next}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`
      }
    },
    [onOpenChange, open, cookieName],
  )

  const toggleSidebar = React.useCallback(() => {
    if (isMobile) {
      setOpenMobile((value) => !value)
    } else {
      setOpen((value) => !value)
    }
  }, [isMobile, setOpen])

  React.useEffect(() => {
    if (!keyboardShortcut) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== keyboardShortcut.toLowerCase() || !(event.metaKey || event.ctrlKey)) return
      // In a rich text editor ⌘B is bold; the sidebar leaves it alone.
      if (event.target instanceof HTMLElement && event.target.isContentEditable) return
      event.preventDefault()
      toggleSidebar()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [keyboardShortcut, toggleSidebar])

  const state = open ? "expanded" : "collapsed"
  const context = React.useMemo<SidebarContextProps>(
    () => ({ state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar }),
    [state, open, setOpen, isMobile, openMobile, toggleSidebar],
  )

  return (
    <SidebarContext.Provider value={context}>
      <ShortcutContext.Provider value={keyboardShortcut}>
        {/* One provider for the rail's tooltips: one shows at a time, and moving
            from icon to icon switches at once. */}
        <TooltipProvider>
          <div
            data-slot="sidebar-wrapper"
            style={{ "--sidebar-width": SIDEBAR_WIDTH, "--sidebar-width-icon": SIDEBAR_WIDTH_ICON, ...style } as React.CSSProperties}
            className={cn("group/sidebar-wrapper flex min-h-svh w-full has-data-[variant=inset]:bg-sidebar", className)}
            {...props}
          >
            {children}
          </div>
        </TooltipProvider>
      </ShortcutContext.Provider>
    </SidebarContext.Provider>
  )
}

type SidebarProps = React.ComponentProps<"div"> & {
  /**
   * The side of the screen. Left and right are sides of the screen, the same in
   * both text directions: in a right-to-left app pass "right".
   */
  side?: "left" | "right"
  /**
   * `sidebar` sits flush with a line at its edge, `floating` is a rounded panel 8
   * from the edges, `inset` leaves the page as a rounded surface beside it (wrap
   * the page in SidebarInset).
   */
  variant?: "sidebar" | "floating" | "inset"
  /**
   * How it collapses: `offcanvas` slides off the screen, `icon` narrows to a rail
   * of icons, `none` never collapses.
   */
  collapsible?: "offcanvas" | "icon" | "none"
  /** The name of the panel that opens on a phone, for a screen reader. */
  mobileTitle?: string
}

function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  mobileTitle = "Sidebar",
  className,
  children,
  dir,
  lang,
  ...props
}: SidebarProps) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar()
  // The phone panel sits in a portal, outside the app's dir="rtl" box, so it takes
  // the direction from DirectionProvider.
  const direction = useDirection()

  if (collapsible === "none") {
    return (
      <SideContext.Provider value={side}>
        <div
          data-slot="sidebar"
          dir={dir}
          lang={lang}
          className={cn("flex h-full w-(--sidebar-width) flex-col bg-sidebar font-sans text-sidebar-foreground", className)}
          {...props}
        >
          {children}
        </div>
      </SideContext.Provider>
    )
  }

  if (isMobile) {
    return (
      <SideContext.Provider value={side}>
        <Sheet open={openMobile} onOpenChange={setOpenMobile}>
          <SheetContent
            dir={dir ?? (direction === "rtl" ? "rtl" : undefined)}
            lang={lang}
            data-sidebar="sidebar"
            data-slot="sidebar"
            data-mobile="true"
            side={side}
            // The trigger that opened it closes it too, and so do Escape and a tap
            // outside, so the sheet needs no × of its own.
            showCloseButton={false}
            className="bg-sidebar p-0 text-sidebar-foreground data-[side=left]:w-(--sidebar-width) data-[side=right]:w-(--sidebar-width)"
            style={{ "--sidebar-width": `var(--sidebar-width-mobile, ${SIDEBAR_WIDTH_MOBILE})` } as React.CSSProperties}
          >
            <SheetHeader className="sr-only">
              <SheetTitle>{mobileTitle}</SheetTitle>
            </SheetHeader>
            <div className="flex size-full flex-col">{children}</div>
          </SheetContent>
        </Sheet>
      </SideContext.Provider>
    )
  }

  const spaced = variant === "floating" || variant === "inset"
  return (
    <SideContext.Provider value={side}>
      <div
        className="group peer hidden font-sans text-sidebar-foreground md:block"
        data-state={state}
        data-collapsible={state === "collapsed" ? collapsible : ""}
        data-variant={variant}
        data-side={side}
        data-slot="sidebar"
      >
        {/* The room the sidebar takes in the row: the panel itself stays at the
            screen's edge, so the page scrolls beside it. */}
        <div
          data-slot="sidebar-gap"
          className={cn(
            "relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-out motion-reduce:transition-none",
            "group-data-[collapsible=offcanvas]:w-0",
            // Inset: SidebarInset brings its own 8 around, so the room is 8 less.
            variant === "inset" && "w-[calc(var(--sidebar-width)-(--spacing(2)))] group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(2)))]",
            variant === "floating" && "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]",
            // + 1px for the line at the edge, so the icons sit in the middle of the rail.
            variant === "sidebar" && "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+1px)]",
          )}
        />
        <div
          data-slot="sidebar-container"
          data-side={side}
          dir={dir}
          lang={lang}
          className={cn(
            "fixed inset-y-0 z-10 hidden w-(--sidebar-width) md:flex",
            "transition-[translate,width] duration-200 ease-out motion-reduce:transition-none",
            "data-[side=left]:left-0 data-[side=right]:right-0",
            // Collapsed off the screen, by its own width.
            "data-[side=left]:group-data-[collapsible=offcanvas]:-translate-x-full data-[side=right]:group-data-[collapsible=offcanvas]:translate-x-full",
            spaced
              ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]"
              : "border-sidebar-border group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+1px)] group-data-[side=left]:border-r group-data-[side=right]:border-l",
            className,
          )}
          {...props}
        >
          <div
            data-sidebar="sidebar"
            data-slot="sidebar-inner"
            className={cn(
              "flex size-full flex-col bg-sidebar [--avatar-cutout:var(--color-sidebar)]",
              // Off the screen nothing inside takes focus and a screen reader skips
              // it; it stays visible while it slides out.
              "transition-[visibility] duration-200 group-data-[collapsible=offcanvas]:invisible motion-reduce:transition-none",
              "group-data-[variant=floating]:rounded-2xl group-data-[variant=floating]:ring-1 group-data-[variant=floating]:ring-sidebar-border",
              "forced-colors:group-data-[variant=floating]:border forced-colors:group-data-[variant=floating]:border-[CanvasText]",
            )}
          >
            {children}
          </div>
        </div>
      </div>
    </SideContext.Provider>
  )
}

/**
 * The button that opens and closes the sidebar: our ghost icon Button. It says
 * whether the sidebar shows (aria-expanded) and names the shortcut. Translate its
 * name with aria-label.
 */
function SidebarTrigger({ className, onClick, children, ...props }: React.ComponentProps<typeof Button>) {
  const { toggleSidebar, isMobile, open, openMobile } = useSidebar()
  const shortcut = React.useContext(ShortcutContext)
  const key = shortcut ? shortcut.toUpperCase() : null
  return (
    <Button
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      aria-label="Toggle Sidebar"
      aria-expanded={isMobile ? openMobile : open}
      {...(key ? { "aria-keyshortcuts": `Meta+${key} Control+${key}` } : {})}
      // An open sidebar is the resting state, so the button does not stay lit the
      // way a Button with an open popup does.
      className={cn("aria-expanded:bg-transparent aria-expanded:text-foreground/75 dark:aria-expanded:text-foreground/85", className)}
      onClick={(event) => {
        onClick?.(event)
        toggleSidebar()
      }}
      {...props}
    >
      {children ?? (
        // Lucide "panel-left"; mirrored where the text runs right to left.
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.571} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:-scale-x-100">
          <rect width="18" height="18" x="3" y="3" rx="2" />
          <path d="M9 3v18" />
        </svg>
      )}
    </Button>
  )
}

/**
 * A thin strip along the sidebar's edge that toggles it on a click, for a pointer
 * only. The keyboard and a screen reader have SidebarTrigger and the shortcut, so
 * the strip is out of the Tab order and hidden from them, and never a second
 * "Toggle Sidebar" to pass. Translate its hint with title. Put it last in Sidebar.
 */
function SidebarRail({ className, ...props }: React.ComponentProps<"button">) {
  const { toggleSidebar } = useSidebar()
  return (
    <button
      type="button"
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-hidden="true"
      title="Toggle Sidebar"
      tabIndex={-1}
      onClick={toggleSidebar}
      className={cn(
        // 16 wide, centred on the sidebar's edge; a 2px line shows under the pointer.
        "visible absolute inset-y-0 z-20 hidden w-4 outline-none md:flex",
        "group-data-[side=left]:left-full group-data-[side=left]:-translate-x-1/2 group-data-[side=right]:right-full group-data-[side=right]:translate-x-1/2",
        "after:absolute after:inset-y-0 after:left-1/2 after:w-0.5 after:-translate-x-1/2 hover:after:bg-sidebar-border forced-colors:hover:after:bg-[CanvasText]",
        // The arrow points where the edge will go.
        "in-data-[side=left]:cursor-w-resize in-data-[side=right]:cursor-e-resize",
        "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize",
        // Off the screen the sidebar leaves the strip just inside the screen's edge.
        "group-data-[collapsible=offcanvas]:translate-x-0!",
        className,
      )}
      {...props}
    />
  )
}

/**
 * The page beside the sidebar, the main landmark. With variant="inset" it is a
 * rounded surface 8 from the edges. Where the page already has a main, pass
 * render={<div />}.
 */
function SidebarInset({ className, render, ref, ...props }: useRender.ComponentProps<"main">) {
  return useRender({
    defaultTagName: "main",
    render,
    ref,
    props: {
      "data-slot": "sidebar-inset",
      ...props,
      className: cn(
        "relative flex w-full min-w-0 flex-1 flex-col bg-background",
        "md:group-has-data-[variant=inset]/sidebar-wrapper:m-2 md:group-has-data-[variant=inset]/sidebar-wrapper:rounded-2xl",
        "md:group-has-data-[variant=inset]/sidebar-wrapper:ring-1 md:group-has-data-[variant=inset]/sidebar-wrapper:ring-hairline",
        "forced-colors:md:group-has-data-[variant=inset]/sidebar-wrapper:border forced-colors:md:group-has-data-[variant=inset]/sidebar-wrapper:border-[CanvasText]",
        className,
      ),
    },
  })
}

/** Our Input at the sidebar's row height (32), for a search over the menu. */
function SidebarInput(props: React.ComponentProps<typeof Input>) {
  return <Input data-sidebar="input" size="sm" {...props} />
}

/** The top of the sidebar, which stays while the content scrolls: a logo, a workspace switcher. */
function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-header" data-sidebar="header" className={cn("flex flex-col gap-2 p-2", className)} {...props} />
}

/** The bottom of the sidebar, which stays too: the account, settings. */
function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-footer" data-sidebar="footer" className={cn("flex flex-col gap-2 p-2", className)} {...props} />
}

function SidebarSeparator({ className, ...props }: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={cn("mx-2 bg-sidebar-border data-[orientation=horizontal]:w-auto", className)}
      {...props}
    />
  )
}

/** The groups, between the header and the footer. It scrolls when they do not fit. */
function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      data-sidebar="content"
      className={cn("flex min-h-0 flex-1 flex-col overflow-auto group-data-[collapsible=icon]:overflow-hidden", className)}
      {...props}
    />
  )
}

/** One section of the sidebar: a label, an action beside it, and a menu. */
function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-group" data-sidebar="group" className={cn("relative flex w-full min-w-0 flex-col p-2", className)} {...props} />
}

const focusOutline = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring focus-visible:outline-solid"
// A 14px icon beside 14px text, as in a menu row and a small Button; the stroke keeps the line at 1.5px.
const rowIcon = "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5 [&_svg:not([class*='size-'])]:[stroke-width:2.571]"

/**
 * The group's name. On the icon rail it fades and gives its row back. With
 * render={<CollapsibleTrigger />} it opens and closes the group.
 */
function SidebarGroupLabel({ className, render, ref, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: {
      "data-slot": "sidebar-group-label",
      "data-sidebar": "group-label",
      ...props,
      className: cn(
        "flex h-8 shrink-0 items-center rounded-lg px-2 text-caption font-medium text-muted-foreground",
        "transition-[margin,opacity,visibility] duration-200 ease-out motion-reduce:transition-none",
        "group-data-[collapsible=icon]:invisible group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0",
        "[:is(a,button)&]:w-full [:is(a,button)&]:cursor-pointer [:is(a,button)&]:text-start",
        focusOutline,
        rowIcon,
        className,
      ),
    },
  })
}

// In forced colors the current row takes the Highlight fill, so an action or a badge
// that sits on it takes HighlightText, or its text would be the page's on that fill.
const onHighlight =
  "forced-colors:peer-data-active/menu-button:text-[HighlightText] forced-colors:peer-data-active/menu-button:forced-color-adjust-none"

// Development only: a screen reader says just "button" for an icon button with no name.
function useNameWarning(part: string) {
  const ref = React.useRef<HTMLElement>(null)
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    const node = ref.current
    if (!node) return
    const named =
      !!node.textContent?.trim() || !!node.getAttribute("aria-label")?.trim() || !!node.getAttribute("aria-labelledby") || !!node.getAttribute("title")?.trim()
    if (!named) {
      console.warn(`${part}: give it a name, with aria-label or a visually hidden text (className="sr-only"), so a screen reader can say what it does.`)
    }
  }, [part])
  return ref
}

const actionClassName = cn(
  // A 20 square holding a 16 icon; on a touch screen its target reaches 8 further.
  "absolute flex size-5 cursor-pointer items-center justify-center rounded-md p-0 text-sidebar-foreground",
  "not-aria-disabled:hover:bg-sidebar-accent not-aria-disabled:hover:text-sidebar-accent-foreground aria-expanded:bg-sidebar-accent aria-expanded:text-sidebar-accent-foreground",
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-60 forced-colors:aria-disabled:text-[GrayText] forced-colors:aria-disabled:opacity-100",
  "after:absolute after:-inset-2 md:after:hidden",
  "group-data-[collapsible=icon]:hidden",
  focusOutline,
  rowIcon,
)

/** A small icon button at the end of the group's label: "Add project". Name it. */
function SidebarGroupAction({ className, render, ref, ...props }: useRender.ComponentProps<"button">) {
  const nameCheck = useNameWarning("SidebarGroupAction")
  return useRender({
    defaultTagName: "button",
    render,
    ref: [ref, nameCheck] as React.Ref<Element>[],
    props: {
      ...(render ? {} : { type: "button" }),
      "data-slot": "sidebar-group-action",
      "data-sidebar": "group-action",
      ...props,
      className: cn(actionClassName, "end-3 top-3.5", className),
    },
  })
}

function SidebarGroupContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-group-content" data-sidebar="group-content" className={cn("w-full text-body-sm", className)} {...props} />
}

/** A list of rows. Each SidebarMenuItem holds one button and what belongs to it. */
function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="sidebar-menu" data-sidebar="menu" className={cn("flex w-full min-w-0 flex-col gap-1", className)} {...props} />
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-item" data-sidebar="menu-item" className={cn("group/menu-item relative", className)} {...props} />
}

type SidebarMenuButtonVariant = "default" | "outline"
type SidebarMenuButtonSize = "default" | "sm" | "lg"

const menuButtonVariant: Record<SidebarMenuButtonVariant, string> = {
  default: "",
  // The edge is a real border, so forced colors keeps it; the padding gives the pixel back.
  outline: "border border-sidebar-border bg-background px-[calc(--spacing(2)-1px)] group-data-[collapsible=icon]:p-2!",
}

const menuButtonSize: Record<SidebarMenuButtonSize, string> = {
  default: "h-8 text-body-sm",
  sm: "h-7 text-caption",
  // Two lines beside a 32 logo or avatar: a workspace, an account.
  lg: "h-12 text-body-sm group-data-[collapsible=icon]:p-0! [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25]",
}

type SidebarMenuButtonProps = useRender.ComponentProps<"button"> & {
  /** The row of the page or the view that shows now: filled, in medium weight, and announced as current. */
  isActive?: boolean
  variant?: SidebarMenuButtonVariant
  /** The row's height: 28 · 32 · 48. */
  size?: SidebarMenuButtonSize
  /**
   * Shown beside the row while the sidebar is an icon rail, where the row's text
   * is cut. A string, or TooltipContent's props.
   */
  tooltip?: string | TooltipContentProps
  /** Dims the row and stops its click. It stays focusable, so a Tooltip can say why. */
  disabled?: boolean
}

/**
 * A row of the menu: an icon and a text in a span. A button by default;
 * render={<a href="…" />} or your router's Link makes it a link.
 */
function SidebarMenuButton({
  render,
  isActive = false,
  variant = "default",
  size = "default",
  tooltip,
  disabled,
  className,
  onClick,
  ref,
  ...props
}: SidebarMenuButtonProps) {
  const { isMobile, state, setOpenMobile } = useSidebar()
  const side = React.useContext(SideContext)
  const inactive = disabled || props["aria-disabled"] === true || props["aria-disabled"] === "true"
  // A link (anything with an href) is the current page; another control is the
  // current item of its set.
  const isLink = React.isValidElement<{ href?: unknown }>(render) && render.props.href != null

  const button = useRender({
    defaultTagName: "button",
    render,
    ref,
    props: {
      ...(render ? {} : { type: "button" }),
      "data-slot": "sidebar-menu-button",
      "data-sidebar": "menu-button",
      "data-size": size,
      "data-variant": variant,
      ...(isActive ? { "data-active": "", "aria-current": isLink ? "page" : "true" } : {}),
      ...props,
      ...(inactive ? { "aria-disabled": true } : {}),
      onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
        if (inactive) {
          event.preventDefault()
          return
        }
        onClick?.(event)
        // On a phone a link leads to another page, and the sheet must not stay over it.
        if (isMobile && event.currentTarget.hasAttribute("href")) setOpenMobile(false)
      },
      className: cn(
        "peer/menu-button group/menu-button flex w-full cursor-pointer items-center gap-2 overflow-hidden rounded-lg p-2 text-start font-sans text-sidebar-foreground",
        "transition-[width,height,padding] duration-200 ease-out motion-reduce:transition-none",
        "not-aria-disabled:hover:bg-sidebar-accent not-aria-disabled:hover:text-sidebar-accent-foreground",
        "data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground",
        // Lit while its menu is open. Not on aria-expanded alone: a row that opens
        // a submenu stays as it was.
        "[&[aria-haspopup][aria-expanded=true]]:bg-sidebar-accent [&[aria-haspopup][aria-expanded=true]]:text-sidebar-accent-foreground",
        "aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
        // Room for a SidebarMenuAction or a SidebarMenuBadge at the end.
        "group-has-data-[sidebar=menu-action]/menu-item:pe-8 group-has-data-[sidebar=menu-badge]/menu-item:pe-8",
        // On the icon rail the row is a 32 square around its 14px icon; the gap keeps the label out of the square.
        "group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:gap-2.25! group-data-[collapsible=icon]:p-2.25!",
        "[&>span:last-child]:truncate",
        "forced-colors:data-active:bg-[Highlight]! forced-colors:data-active:text-[HighlightText]! forced-colors:data-active:forced-color-adjust-none",
        "forced-colors:aria-disabled:text-[GrayText] forced-colors:aria-disabled:opacity-100",
        focusOutline,
        rowIcon,
        menuButtonVariant[variant],
        menuButtonSize[size],
        className,
      ),
    },
  })

  if (!tooltip) {
    return button
  }

  const content = typeof tooltip === "string" ? { children: tooltip } : tooltip
  return (
    // The tooltip repeats the row's own text for the eye, so the row does not take
    // it as its description: a screen reader already reads the text, cut or not.
    <Tooltip disabled={state !== "collapsed" || isMobile}>
      <TooltipPrimitive.Trigger render={button} />
      <TooltipContent side={side === "left" ? "right" : "left"} align="center" {...content} />
    </Tooltip>
  )
}

type SidebarMenuActionProps = useRender.ComponentProps<"button"> & {
  /** Hidden until the pointer is on the row or focus is inside it. Always shown on a touch screen. */
  showOnHover?: boolean
}

/** A small icon button at the end of a row, beside its SidebarMenuButton: "More". Name it. */
function SidebarMenuAction({ className, render, showOnHover = false, ref, ...props }: SidebarMenuActionProps) {
  const nameCheck = useNameWarning("SidebarMenuAction")
  return useRender({
    defaultTagName: "button",
    render,
    ref: [ref, nameCheck] as React.Ref<Element>[],
    props: {
      ...(render ? {} : { type: "button" }),
      "data-slot": "sidebar-menu-action",
      "data-sidebar": "menu-action",
      ...props,
      className: cn(
        actionClassName,
        "end-1 top-1.5 peer-hover/menu-button:text-sidebar-accent-foreground",
        "peer-data-[size=lg]/menu-button:top-3.5 peer-data-[size=sm]/menu-button:top-1",
        onHighlight,
        showOnHover &&
          "group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 peer-data-active/menu-button:text-sidebar-accent-foreground aria-expanded:opacity-100 md:opacity-0",
        className,
      ),
    },
  })
}

/** A count at the end of a row. A screen reader reads it after the row's text. */
function SidebarMenuBadge({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      data-sidebar="menu-badge"
      className={cn(
        "pointer-events-none absolute end-1 top-1.5 flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-caption font-medium text-sidebar-foreground tabular-nums select-none",
        "peer-hover/menu-button:text-sidebar-accent-foreground peer-data-active/menu-button:text-sidebar-accent-foreground",
        "peer-data-[size=lg]/menu-button:top-3.5 peer-data-[size=sm]/menu-button:top-1",
        "group-data-[collapsible=icon]:hidden",
        onHighlight,
        className,
      )}
      {...props}
    />
  )
}

type SidebarMenuSkeletonProps = React.ComponentProps<"div"> & {
  /** Adds a 16 square before the line, for a menu whose rows have icons. */
  showIcon?: boolean
}

/**
 * A row's placeholder while the menu loads. The line's width differs from row to
 * row, and is the same on the server and in the browser.
 */
function SidebarMenuSkeleton({ className, showIcon = false, ...props }: SidebarMenuSkeletonProps) {
  const id = React.useId()
  // 50% to 90%, from the row's id: a random number would differ after hydration.
  const width = 50 + ([...id].reduce((sum, char) => sum * 31 + char.charCodeAt(0), 7) % 41)
  return (
    <div data-slot="sidebar-menu-skeleton" data-sidebar="menu-skeleton" className={cn("flex h-8 items-center gap-2 rounded-lg px-2", className)} {...props}>
      {showIcon ? <Skeleton data-sidebar="menu-skeleton-icon" className="size-3.5 rounded-sm" /> : null}
      <Skeleton
        data-sidebar="menu-skeleton-text"
        className="h-4 max-w-(--skeleton-width) flex-1"
        style={{ "--skeleton-width": `${width}%` } as React.CSSProperties}
      />
    </div>
  )
}

/** A second level under a row, along a line that starts under the row's icon. */
function SidebarMenuSub({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      data-sidebar="menu-sub"
      className={cn(
        // 15 + the 1px line: the line runs under the centre of the 16 icon above.
        "ms-[15px] me-3.5 flex min-w-0 flex-col gap-1 border-s border-sidebar-border px-2.5 py-0.5",
        "group-data-[collapsible=icon]:hidden",
        className,
      )}
      {...props}
    />
  )
}

function SidebarMenuSubItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-sub-item" data-sidebar="menu-sub-item" className={cn("group/menu-sub-item relative", className)} {...props} />
}

type SidebarMenuSubButtonProps = useRender.ComponentProps<"a"> & {
  /** The text: `md` 14, `sm` 12. The row is 28 high in both. */
  size?: "sm" | "md"
  /** The row of the page that shows now. */
  isActive?: boolean
}

/** A row of the second level. A link by default. */
function SidebarMenuSubButton({ render, size = "md", isActive = false, className, onClick, ref, ...props }: SidebarMenuSubButtonProps) {
  const { isMobile, setOpenMobile } = useSidebar()
  const inactive = props["aria-disabled"] === true || props["aria-disabled"] === "true"
  return useRender({
    defaultTagName: "a",
    render,
    ref,
    props: {
      "data-slot": "sidebar-menu-sub-button",
      "data-sidebar": "menu-sub-button",
      "data-size": size,
      ...(isActive ? { "data-active": "", "aria-current": "page" } : {}),
      ...props,
      // An inactive link (aria-disabled) stays focusable and goes nowhere.
      onClick: (event: React.MouseEvent<HTMLAnchorElement>) => {
        if (inactive) {
          event.preventDefault()
          return
        }
        onClick?.(event)
        if (isMobile && event.currentTarget.hasAttribute("href")) setOpenMobile(false)
      },
      className: cn(
        "flex h-7 min-w-0 cursor-pointer items-center gap-2 overflow-hidden rounded-md px-2 font-sans text-sidebar-foreground",
        "not-aria-disabled:hover:bg-sidebar-accent not-aria-disabled:hover:text-sidebar-accent-foreground",
        "data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground",
        "data-[size=md]:text-body-sm data-[size=sm]:text-caption",
        "aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
        "group-data-[collapsible=icon]:hidden [&>span:last-child]:truncate",
        "forced-colors:data-active:bg-[Highlight]! forced-colors:data-active:text-[HighlightText]! forced-colors:data-active:forced-color-adjust-none",
        "forced-colors:aria-disabled:text-[GrayText] forced-colors:aria-disabled:opacity-100",
        focusOutline,
        rowIcon,
        className,
      ),
    },
  })
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
}
export type { SidebarMenuButtonProps, SidebarProps, SidebarProviderProps }
