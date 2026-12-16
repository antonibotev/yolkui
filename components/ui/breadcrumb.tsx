import * as React from "react"
import { useRender } from "@base-ui/react/use-render"

import { cn } from "@/lib/utils"

// Glyphs: Lucide's shapes (lucide.dev, ISC License) on its 24 grid. The stroke keeps
// the line at 1.5px for the size drawn: 2.25 at 16px, 2.571 at 14, 3 at 12.

// Button's focus outline: instant, an outline (never a ring), offset 2.
const focusOutline =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"

// Text sits in a span of its own, so `className="max-w-40 truncate"` on a link or
// the page ends a long name in an ellipsis: the link is a flex row (icon + label),
// and text-overflow does nothing on text placed straight in a flex container.
// Without `truncate` the span wraps like plain text.
function wrapText(children: React.ReactNode) {
  return React.Children.map(children, (child) =>
    typeof child === "string" || typeof child === "number" ? (
      <span className="min-w-0 overflow-hidden text-ellipsis">{child}</span>
    ) : (
      child
    ),
  )
}

/**
 * The path from the top of a site to the current page. A `nav` landmark named
 * "Breadcrumb"; pass `aria-label` to translate it.
 */
function Breadcrumb({ "aria-label": ariaLabel = "Breadcrumb", ...props }: React.ComponentProps<"nav">) {
  return <nav aria-label={ariaLabel} data-slot="breadcrumb" {...props} />
}

function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        // A path that does not fit wraps: every step stays visible and reachable.
        // 6 between everything, rows included; a single word too long for the line
        // breaks inside itself.
        "flex flex-wrap items-center gap-1.5 wrap-break-word",
        "font-sans text-body-sm text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5",
        // A separator never starts a line. The step before it reserves the
        // separator's room (16 + the 6px gap) as an end margin, and the separator
        // moves back into it (-ms-5.5 below), so the two wrap as one.
        "has-[+[data-slot=breadcrumb-separator]]:me-5.5",
        className,
      )}
      {...props}
    />
  )
}

/**
 * A step that goes somewhere. An `<a>` by default; a router's link through
 * `render`: `<BreadcrumbLink render={<Link href="/projects" />}>Projects</BreadcrumbLink>`.
 */
function BreadcrumbLink({ className, render, children, ...props }: useRender.ComponentProps<"a">) {
  // The label may also come inside the render element, whose own children win
  // over ours: render={<Link href="/">Home</Link>}. Wrap it there.
  const inner = React.isValidElement<{ children?: React.ReactNode }>(render) ? render.props.children : undefined
  const element =
    children === undefined && inner !== undefined && React.isValidElement(render)
      ? React.cloneElement(render, undefined, wrapText(inner))
      : render
  return useRender({
    defaultTagName: "a",
    render: element,
    props: {
      ...props,
      ...(children === undefined ? {} : { children: wrapText(children) }),
      "data-slot": "breadcrumb-link",
      className: cn(
        "relative inline-flex min-w-0 items-center gap-1.5 rounded-sm",
        // The text is 20 high; the hit area is 24.
        "after:absolute after:inset-x-0 after:-inset-y-0.5",
        // Hover is the colour alone, as Tabs: the link takes the text colour.
        "transition-[color] duration-150 hover:text-foreground",
        // The icon never scales: 16px, and one that sets its own size-* keeps it.
        "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] [&_svg]:pointer-events-none [&_svg]:shrink-0",
        focusOutline,
        className,
      ),
    },
  })
}

/**
 * The current page, the last step: text, not a link. Screen readers hear it as
 * the current page (`aria-current`), as a link that goes nowhere.
 */
function BreadcrumbPage({ className, children, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      role="link"
      aria-disabled="true"
      aria-current="page"
      data-slot="breadcrumb-page"
      className={cn(
        // Darker and medium. Grey against near-black is 2.5–2.7:1, under the 3:1
        // asked when colour is the only difference, so the weight is a second sign.
        // The page is always the last step, so its extra width moves nothing.
        "inline-flex min-w-0 items-center gap-1.5 font-medium text-foreground",
        "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:[stroke-width:2.25] [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {wrapText(children)}
    </span>
  )
}

/**
 * The mark between two steps: a chevron, or whatever is passed as children.
 * Decorative, so hidden from screen readers.
 */
function BreadcrumbSeparator({ children, className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      role="presentation"
      aria-hidden="true"
      data-slot="breadcrumb-separator"
      className={cn(
        // A fixed 16px box, so the room the step before it reserves always fits. A
        // step lighter than the links, so the words lead.
        "inline-flex w-4 shrink-0 items-center justify-center text-input-action",
        // Only after a step: a separator written inside a BreadcrumbItem (some
        // shadcn examples do) is spaced by that item's gap and must not move.
        "[[data-slot=breadcrumb-item]+&]:-ms-5.5",
        // block, so a display class on the separator (hidden md:block) never leaves
        // the glyph sitting on a text baseline.
        "[&>svg:not([class*='size-'])]:size-4 [&>svg:not([class*='size-'])]:[stroke-width:2.25] [&>svg]:block [&>svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {children ?? (
        // Points down the path, so it turns around in a right-to-left page.
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" className="rtl:-scale-x-100">
          <path d="m9 18 6-6-6-6" />
        </svg>
      )}
    </li>
  )
}

function EllipsisIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
      <circle cx="5" cy="12" r="1" />
    </svg>
  )
}

/**
 * Three dots standing for steps left out of a long path. Decorative on its own;
 * to let people reach the hidden steps, use `BreadcrumbEllipsisButton` as the
 * trigger of a menu.
 */
function BreadcrumbEllipsis({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      role="presentation"
      aria-hidden="true"
      data-slot="breadcrumb-ellipsis"
      className={cn("inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4 [&>svg]:[stroke-width:2.25]", className)}
      {...props}
    >
      <EllipsisIcon />
    </span>
  )
}

/**
 * The three dots as a button, for the trigger of a menu that lists the hidden
 * steps: `<DropdownMenuTrigger render={<BreadcrumbEllipsisButton />} />`. Named
 * "Show hidden steps"; pass `aria-label` to translate it.
 */
function BreadcrumbEllipsisButton({ className, render, ...props }: useRender.ComponentProps<"button">) {
  return useRender({
    defaultTagName: "button",
    render,
    props: {
      type: "button" as const,
      ...props,
      // Spread only a label that is set: an undefined one would erase the default.
      "aria-label": props["aria-label"] ?? (props["aria-labelledby"] ? undefined : "Show hidden steps"),
      "data-slot": "breadcrumb-ellipsis-button",
      className: cn(
        "relative inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-sm [&>svg]:size-4 [&>svg]:[stroke-width:2.25]",
        // A 16px glyph in the row's line; the hit area is 24.
        "after:absolute after:-inset-1",
        // No fill: the dots darken on hover and while the menu is open.
        "transition-[color] duration-150 hover:text-foreground data-popup-open:text-foreground",
        focusOutline,
        className,
      ),
      children: <EllipsisIcon />,
    },
  })
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
  BreadcrumbEllipsisButton,
}
