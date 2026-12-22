"use client"

import * as React from "react"
import { useRender } from "@base-ui/react/use-render"

import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"

// A row of content: media, a title and a description, actions at the end. For a
// setting with a control in it, use Field; an Item only shows and links.
//
//   <ItemGroup>
//     <Item>
//       <ItemMedia variant="icon"><FileText /></ItemMedia>
//       <ItemContent>
//         <ItemTitle>Quarterly report</ItemTitle>
//         <ItemDescription>Updated two days ago</ItemDescription>
//       </ItemContent>
//       <ItemActions>
//         <Button variant="outline" size="sm">Open</Button>
//       </ItemActions>
//     </Item>
//   </ItemGroup>
//
// shadcn's parts, names, props and data-slots, so pasted code works.

/** True inside an ItemGroup, where each row is an item of the list. */
const InGroup = React.createContext(false)

/**
 * A list of items. Plain rows sit flush, their own padding apart; rows with an
 * edge or a fill (outline, muted) get 8 between them.
 */
function ItemGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <InGroup.Provider value={true}>
      <div
        role="list"
        data-slot="item-group"
        className={cn(
          "group/item-group flex w-full flex-col yk-item-group",
          className,
        )}
        {...props}
      />
    </InGroup.Provider>
  )
}

/**
 * A line between two rows of a group. A list may hold only its items, and the
 * rows already say where one ends, so a screen reader skips the line.
 */
function ItemSeparator({ className, ...props }: React.ComponentProps<typeof Separator>) {
  return <Separator data-slot="item-separator" orientation="horizontal" aria-hidden="true" className={className} {...props} />
}

type ItemVariant = "default" | "outline" | "muted"
type ItemSize = "default" | "sm" | "xs"

const itemVariant: Record<ItemVariant, string> = {
  default: "yk-item-variant-default",
  outline: "yk-item-variant-outline",
  muted: "yk-item-variant-muted",
}

const itemSize: Record<ItemSize, string> = {
  default: "yk-item-size-default",
  sm: "yk-item-size-sm",
  // Inside a menu row the row's own padding is enough.
  xs: "yk-item-size-xs",
}

interface ItemProps extends useRender.ComponentProps<"div"> {
  /** `default` has no edge, `outline` a 1px border, `muted` a faint fill. */
  variant?: ItemVariant
  /** The padding and the gap: 16 · 12 · 8 around the content. */
  size?: ItemSize
}

/**
 * One row. A div by default; `render={<a href="…" />}` makes the whole row a link
 * (or a button), which then takes a hover fill and the focus outline.
 */
function Item({ className, variant = "default", size = "default", render, ...props }: ItemProps) {
  const inGroup = React.useContext(InGroup)
  const element = useRender({
    defaultTagName: "div",
    render,
    props: {
      // A plain row is the list's item itself. A link keeps its own role, so it
      // gets a wrapper below.
      ...(inGroup && !render ? { role: "listitem" } : null),
      ...props,
      "data-slot": "item",
      "data-variant": variant,
      "data-size": size,
      className: cn(
        "group/item flex w-full flex-wrap items-center yk-item",
        itemVariant[variant],
        itemSize[size],
        // As a link or a button: a pointer, the gray hover fill and the focus outline.
        "[:is(a,button)&]:cursor-pointer [:is(a,button)&]:text-start yk-item-hover",
        "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
        className,
      ),
    },
  })

  return inGroup && render ? (
    <div role="listitem" data-slot="item-row">
      {element}
    </div>
  ) : (
    element
  )
}

type ItemMediaVariant = "default" | "icon" | "image"

interface ItemMediaProps extends React.ComponentProps<"div"> {
  /**
   * `default` holds anything (an avatar, a checkbox). `icon` sizes one icon to
   * 16px. `image` is a square that crops a picture: 40, 32 at sm, 24 at xs.
   */
  variant?: ItemMediaVariant
}

function ItemMedia({ className, variant = "default", ...props }: ItemMediaProps) {
  return (
    <div
      data-slot="item-media"
      data-variant={variant}
      className={cn(
        "flex shrink-0 items-center justify-center yk-item-media [&_svg]:pointer-events-none [&_svg]:shrink-0",
        // Beside a description the media lines up with the title, not the middle of both lines.
        "yk-item-media-motion group-has-data-[slot=item-description]/item:self-start",
        variant === "icon" && "yk-item-media-text",
        variant === "image" && [
          "yk-item-media-image",
          "[&_img]:size-full [&_img]:object-cover",
        ],
        className,
      )}
      {...props}
    />
  )
}

/** The title and the description. It takes the free width; a second one beside it hugs its content. */
function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cn("flex min-w-0 flex-1 flex-col yk-item-content [&+[data-slot=item-content]]:flex-none", className)}
      {...props}
    />
  )
}

/** The name of the row. A flex line, so a badge or an icon can sit beside the text. */
function ItemTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-title"
      className={cn("flex w-fit max-w-full items-center yk-item-title", className)}
      {...props}
    />
  )
}

/** Two lines at most. The underline on a link inside means colour is not its only sign. */
function ItemDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="item-description"
      className={cn(
        "line-clamp-2 text-start yk-item-description",
        "yk-item-description-link [&_a]:outline-none yk-item-description-hover",
        "[&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-ring [&_a:focus-visible]:outline-solid",
        className,
      )}
      {...props}
    />
  )
}

/** Buttons, a badge or a chevron at the row's end, 8 apart. */
function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="item-actions" className={cn("flex shrink-0 items-center yk-item-actions", className)} {...props} />
}

/** A full-width line above the content: a picture, or a label with something at its end. */
function ItemHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="item-header" className={cn("flex basis-full items-center justify-between yk-item-header", className)} {...props} />
}

/** A full-width line below the content. */
function ItemFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="item-footer" className={cn("flex basis-full items-center justify-between yk-item-footer", className)} {...props} />
}

export { Item, ItemMedia, ItemContent, ItemActions, ItemGroup, ItemSeparator, ItemTitle, ItemDescription, ItemHeader, ItemFooter }
export type { ItemProps, ItemMediaProps }
