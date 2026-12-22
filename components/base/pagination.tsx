"use client"

import * as React from "react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// the line at 1.5px for the size drawn: 2.25 at 16px, 2.571 at 14, 3 at 12.

type PaginationSize = "xs" | "sm" | "default" | "lg"
type PaginationLinkSize = PaginationSize | "icon-xs" | "icon-sm" | "icon" | "icon-lg"

// A page number is Button's size with a square's minimum: as wide as it is high,
// growing only for a long number ("1024"), never cut. 4 of padding, so two
// and three digits still fit the square.
const square: Record<string, { size: PaginationSize; className: string }> = {
  "icon-xs": { size: "xs", className: "yk-pagination-link-width-xs" },
  "icon-sm": { size: "sm", className: "yk-pagination-link-width-sm" },
  icon: { size: "default", className: "yk-pagination-link-width-default" },
  // On a phone lg keeps its 40 of height and is 36 wide: seven places of 40 are
  // 304px, 16 more than a 320px phone has.
  "icon-lg": { size: "lg", className: "yk-pagination-link-width-lg" },
}
const iconSize = { xs: "icon-xs", sm: "icon-sm", default: "icon", lg: "icon-lg" } as const

// Below sm Previous and Next lose their word and become the square icon button of
// their size. Important, because Button's icon-side padding is a :has() rule that
// outranks a plain utility.
const edgeOnPhone: Record<PaginationSize, string> = {
  xs: "yk-pagination-edge-on-phone-xs",
  sm: "yk-pagination-edge-on-phone-sm",
  default: "yk-pagination-edge-on-phone-default",
  lg: "yk-pagination-edge-on-phone-lg",
}
// The same square at every width, for a row in a narrow place (`compact`).
const edgeCompact: Record<PaginationSize, string> = {
  xs: "yk-pagination-edge-compact-xs",
  sm: "yk-pagination-edge-compact-sm",
  default: "yk-pagination-edge-compact-default",
  lg: "yk-pagination-edge-compact-lg",
}
const ellipsisBox: Record<PaginationSize, string> = {
  xs: "yk-pagination-ellipsis-box-xs",
  sm: "yk-pagination-ellipsis-box-sm",
  default: "yk-pagination-ellipsis-box-default",
  lg: "yk-pagination-ellipsis-box-lg",
}

type RenderProp = React.ReactElement<Record<string, unknown>> | ((props: Record<string, unknown>) => React.ReactElement)

/** Draws `props` on the `render` element (or function), or on an `<a>`. */
function renderElement(render: RenderProp | undefined, props: Record<string, unknown>) {
  if (typeof render === "function") return render(props)
  if (render) {
    const own = render.props
    return React.cloneElement(render, {
      ...props,
      ...own,
      className: cn(props.className as string, own.className as string | undefined),
      // A label written inside the render element wins, as with Base UI's render.
      children: own.children ?? props.children,
    })
  }
  return React.createElement("a", props)
}

// Text sits in a span, as in Button: the icon padding counts elements, and a bare
// text node is invisible to it.
function wrapText(children: React.ReactNode) {
  return React.Children.map(children, (child) =>
    typeof child === "string" || typeof child === "number" ? <span>{child}</span> : child,
  )
}

/**
 * The pages to show for `page` of `total`: numbers, with "ellipsis" where pages
 * are left out. The first and last page always stay, and the list keeps the same
 * length on every page (`siblings` × 2 + 5), so the row never changes width and
 * Next stays under the pointer. Near an end the freed places show more numbers.
 */
function getPaginationRange(page: number, total: number, siblings = 1): Array<number | "ellipsis"> {
  const count = Math.max(0, Math.floor(total))
  const span = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i)
  const places = siblings * 2 + 5
  if (count <= places) return span(1, count)
  const current = Math.min(Math.max(1, Math.floor(page)), count)
  const left = Math.max(current - siblings, 1)
  const right = Math.min(current + siblings, count)
  const dotsLeft = left > 3
  const dotsRight = right < count - 2
  if (!dotsLeft) return [...span(1, siblings * 2 + 3), "ellipsis", count]
  if (!dotsRight) return [1, "ellipsis", ...span(count - (siblings * 2 + 2), count)]
  return [1, "ellipsis", ...span(left, right), "ellipsis", count]
}

interface PaginationProps extends React.ComponentProps<"nav"> {
  /** The current page, from 1. With `total`, the links are drawn for you. */
  page?: number
  /** The page to start on when you do not hold it yourself. */
  defaultPage?: number
  /** How many pages there are. */
  total?: number
  /** Pages shown on each side of the current one. 1 by default; a phone shows none. */
  siblings?: number
  /**
   * The address of a page, `{page}` standing for its number: `href="/blog?page={page}"`.
   * A server page can pass this text; a function works from a client component.
   */
  href?: string | ((page: number) => string)
  /**
   * Your router's link. An element takes its address from `href`, so a server page
   * can pass it: `href="?page={page}" renderLink={<Link href="" />}`. Or a function:
   * `renderLink={(page) => <Link href={`?page=${page}`} />}`.
   */
  renderLink?: React.ReactElement<Record<string, unknown>> | ((page: number) => React.ReactElement<Record<string, unknown>>)
  /** Called with the page that was chosen. Without `href` or `renderLink` the pages are buttons. */
  onPageChange?: (page: number) => void
  size?: PaginationSize
  /**
   * Five places and arrows without words at every width, for a narrow place on a
   * wide screen (a card, a side panel). Without it the row does this below `sm`.
   */
  compact?: boolean
  /** The words on the two ends. */
  previousText?: string
  nextText?: string
  /** What a screen reader hears for the two ends and for a page number. */
  previousLabel?: string
  nextLabel?: string
  getPageLabel?: (page: number) => string
}

/**
 * Links to the pages of a long list. A `nav` landmark named "Pagination"; pass
 * `aria-label` to translate it. Give it `page` and `total` and it draws the row;
 * or compose the parts yourself as children.
 */
function Pagination({
  className,
  page,
  defaultPage,
  total,
  siblings = 1,
  href,
  renderLink,
  onPageChange,
  size = "default",
  compact = false,
  previousText,
  nextText,
  previousLabel,
  nextLabel,
  getPageLabel = (n) => `Page ${n}`,
  children,
  "aria-label": ariaLabel = "Pagination",
  ...props
}: PaginationProps) {
  // Without `page` the row keeps the page itself, starting at `defaultPage`.
  const [own, setOwn] = React.useState(defaultPage ?? 1)
  let content = children
  if (content === undefined && total !== undefined) {
    const count = Math.max(1, Math.floor(total))
    const current = Math.min(Math.max(1, Math.floor(page ?? own)), count)
    const choose = (n: number) => {
      // The current page is already chosen: nothing to report.
      if (n === current) return
      if (page === undefined) setOwn(n)
      onPageChange?.(n)
    }
    const address = (n: number) =>
      href === undefined ? undefined : typeof href === "function" ? href(n) : href.split("{page}").join(String(n))
    // How a link to page n is drawn: a router's link, an <a href>, or a button.
    const target = (n: number) => ({
      ...(renderLink
        ? {
            render:
              typeof renderLink === "function"
                ? renderLink(n)
                : React.cloneElement(renderLink, href === undefined ? {} : { href: address(n) }),
          }
        : href !== undefined
          ? { href: address(n) }
          : { render: <button type="button" /> }),
      ...(onPageChange || page === undefined ? { onClick: () => choose(n) } : {}),
    })
    // A compact lg row takes the phone's 36 of width too, to fit a 320px card.
    const narrowLarge = compact && size === "lg" ? "yk-pagination-narrow-large" : undefined
    const items = (range: Array<number | "ellipsis">, only: string | undefined, prefix: string) =>
      range.map((entry, index) =>
        entry === "ellipsis" ? (
          <PaginationItem key={`${prefix}-ellipsis-${index < range.length / 2 ? "start" : "end"}`} aria-hidden="true" className={only}>
            <PaginationEllipsis size={size} className={narrowLarge} />
          </PaginationItem>
        ) : (
          <PaginationItem key={`${prefix}-${entry}`} className={only}>
            <PaginationLink size={iconSize[size]} isActive={entry === current} aria-label={getPageLabel(entry)} className={narrowLarge && "yk-pagination-link-narrow"} {...target(entry)}>
              {entry}
            </PaginationLink>
          </PaginationItem>
        ),
      )
    const wide = getPaginationRange(current, count, siblings)
    // A phone has room for five places: the first page, the current one, the last.
    const narrow = getPaginationRange(current, count, 0)
    const same = wide.length === narrow.length
    content = (
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious size={size} compact={compact} text={previousText} aria-label={previousLabel} disabled={current <= 1} {...target(Math.max(1, current - 1))} />
        </PaginationItem>
        {compact
          ? items(narrow, undefined, "page")
          : same
            ? items(wide, undefined, "page")
            : [...items(wide, "max-sm:hidden", "wide"), ...items(narrow, "sm:hidden", "narrow")]}
        <PaginationItem>
          <PaginationNext size={size} compact={compact} text={nextText} aria-label={nextLabel} disabled={current >= count} {...target(Math.min(count, current + 1))} />
        </PaginationItem>
      </PaginationContent>
    )
  }
  return (
    <nav
      aria-label={ariaLabel}
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    >
      {content}
    </nav>
  )
}

function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  // 4 between the buttons, at every size.
  return <ul data-slot="pagination-content" className={cn("flex items-center yk-pagination-content", className)} {...props} />
}

function PaginationItem(props: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

interface PaginationLinkProps extends Omit<React.ComponentProps<"a">, "children"> {
  /** The current page: the outline Button, and `aria-current="page"`. */
  isActive?: boolean
  /** Button's sizes. The `icon` ones (the default) make the square of a page number. */
  size?: PaginationLinkSize
  /** Nowhere to go (Previous on the first page): faded, still focusable, does nothing. */
  disabled?: boolean
  /** Your router's link, or a `<button type="button" />` for pages kept in state. */
  render?: RenderProp
  children?: React.ReactNode
}

/**
 * One page. An `<a>` by default; a router's link or a button through `render`.
 * It is our ghost Button, and the outline Button when it is the current page.
 */
function PaginationLink({ className, isActive = false, size = "icon", disabled = false, render, children, ...props }: PaginationLinkProps) {
  const page = square[size]
  // Nowhere to go. The element stays what it was, so focus is not lost when
  // Previous turns inactive under the keyboard on reaching the first page: a
  // button keeps its role and gains aria-disabled; a link cannot be disabled, so
  // it is an <a> with no address that says so; a router's link needs its address,
  // so it keeps it and its click is cancelled. All stay in the Tab order, so a
  // tooltip can explain them, and lose their action.
  const isButton = React.isValidElement(render) && render.type === "button"
  const isRouterLink = React.isValidElement(render) && !isButton
  const inactive = !disabled
    ? {}
    : isButton
      ? { "aria-disabled": true, onClick: undefined }
      : isRouterLink
        ? { "aria-disabled": true }
        : { role: "link", "aria-disabled": true, tabIndex: 0, href: undefined, onClick: undefined }
  const element =
    disabled && isRouterLink && React.isValidElement(render)
      ? // Its own props win over ours, so the cancelled click is set on the element.
        React.cloneElement(render, { onClick: (event: React.MouseEvent) => event.preventDefault() })
      : disabled && !isButton
        ? undefined
        : render
  return renderElement(element, {
    "aria-current": isActive ? "page" : undefined,
    ...props,
    ...inactive,
    "data-slot": "pagination-link",
    "data-active": isActive || undefined,
    "data-variant": isActive ? "outline" : "ghost",
    "data-size": size,
    className: cn(
      buttonVariants({ variant: isActive ? "outline" : "ghost", size: page ? page.size : (size as PaginationSize) }),
      // Numbers of equal width, so 11 and 20 take the same room.
      page && [page.className, "tabular-nums"],
      // The current page at full strength, not Button's resting 75%.
      isActive && "yk-pagination-link-active",
      // Forced colors draw every button with the same border, so the current page
      // takes the system's selection colours, as the selected Tabs item does.
      isActive && "forced-colors:border-[Highlight] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:forced-color-adjust-none",
      className,
    ),
    children: wrapText(children),
  })
}

interface PaginationEdgeProps extends Omit<PaginationLinkProps, "size" | "isActive"> {
  /** The word beside the chevron. It hides below `sm`; the label stays. */
  text?: string
  size?: PaginationSize
  /** No word at any width: the square arrow button. */
  compact?: boolean
}

// Whether an end is a link with an address (its own, or its router link's), so
// it can say which way it goes with rel.
function hasAddress(props: Pick<PaginationLinkProps, "href" | "render" | "disabled">) {
  if (props.disabled) return false
  if (props.href !== undefined) return true
  return React.isValidElement(props.render) && props.render.type !== "button" && props.render.props.href !== undefined
}

// Chevrons point along the reading direction, so they turn around in RTL.
function Chevron({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="yk-pagination-chevron-icon">
      <path d={d} />
    </svg>
  )
}

/** To the page before. Named "Go to previous page"; `aria-label` translates it. */
function PaginationPrevious({ className, text, size = "default", compact = false, children, ...props }: PaginationEdgeProps) {
  return (
    <PaginationLink
      size={size}
      {...props}
      // Spread only a label that is set: an undefined one would erase the default.
      aria-label={props["aria-label"] ?? "Go to previous page"}
      // Tells browsers and search engines which way the link goes.
      rel={props.rel ?? (hasAddress(props) ? "prev" : undefined)}
      data-edge="previous"
      className={cn(compact ? edgeCompact[size] : edgeOnPhone[size], className)}
    >
      <Chevron d="m15 18-6-6 6-6" />
      <span className={compact ? "hidden" : "max-sm:hidden"}>{children ?? text ?? "Previous"}</span>
    </PaginationLink>
  )
}

/** To the page after. Named "Go to next page"; `aria-label` translates it. */
function PaginationNext({ className, text, size = "default", compact = false, children, ...props }: PaginationEdgeProps) {
  return (
    <PaginationLink
      size={size}
      {...props}
      aria-label={props["aria-label"] ?? "Go to next page"}
      rel={props.rel ?? (hasAddress(props) ? "next" : undefined)}
      data-edge="next"
      className={cn(compact ? edgeCompact[size] : edgeOnPhone[size], className)}
    >
      <span className={compact ? "hidden" : "max-sm:hidden"}>{children ?? text ?? "Next"}</span>
      <Chevron d="m9 18 6-6-6-6" />
    </PaginationLink>
  )
}

/** Three dots where pages are left out. Decoration: hidden from screen readers. */
function PaginationEllipsis({ className, size = "default", ...props }: React.ComponentProps<"span"> & { size?: PaginationSize }) {
  return (
    <span
      aria-hidden="true"
      data-slot="pagination-ellipsis"
      className={cn("flex shrink-0 items-center justify-center yk-pagination-ellipsis", ellipsisBox[size], className)}
      {...props}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
        <circle cx="5" cy="12" r="1" />
      </svg>
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
  getPaginationRange,
}
