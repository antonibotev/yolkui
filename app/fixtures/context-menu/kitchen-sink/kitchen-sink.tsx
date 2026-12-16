"use client"

import * as React from "react"

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuLinkItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import ContextMenuDemo from "@/components/examples/context-menu-demo"
import ContextMenuList from "@/components/examples/context-menu-list"

const area = "flex h-20 w-full max-w-xs items-center justify-center rounded-xl border border-dashed border-border text-body-sm text-muted-foreground"

function Controlled() {
  const [grid, setGrid] = React.useState(true)
  const [zoom, setZoom] = React.useState("fit")
  return (
    <ContextMenu>
      <ContextMenuTrigger tabIndex={0} className={area}>
        Canvas
      </ContextMenuTrigger>
      <ContextMenuContent aria-label="Canvas">
        <ContextMenuGroup>
          <ContextMenuLabel>Show</ContextMenuLabel>
          <ContextMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>
            Grid
          </ContextMenuCheckboxItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuRadioGroup value={zoom} onValueChange={setZoom}>
          <ContextMenuLabel>Zoom</ContextMenuLabel>
          <ContextMenuRadioItem value="fit">Fit</ContextMenuRadioItem>
          <ContextMenuRadioItem value="actual">Actual size</ContextMenuRadioItem>
        </ContextMenuRadioGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}

function Links() {
  return (
    <ContextMenu>
      <ContextMenuTrigger tabIndex={0} className={area}>
        Guide
      </ContextMenuTrigger>
      <ContextMenuContent aria-label="Guide">
        <ContextMenuLinkItem href="/docs/installation">Open installation</ContextMenuLinkItem>
        <ContextMenuLinkItem href="/docs/cli">Open the CLI guide</ContextMenuLinkItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

function DisabledSub() {
  return (
    <ContextMenu>
      <ContextMenuTrigger tabIndex={0} className={area}>
        Message
      </ContextMenuTrigger>
      <ContextMenuContent aria-label="Message">
        <ContextMenuItem>Reply</ContextMenuItem>
        <ContextMenuSub disabled>
          <ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem>Inbox</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

function Disabled() {
  return (
    <ContextMenu disabled>
      <ContextMenuTrigger tabIndex={0} className={area}>
        Locked
      </ContextMenuTrigger>
      <ContextMenuContent aria-label="Locked">
        <ContextMenuItem>Rename</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function ContextMenuKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <ContextMenuDemo key="demo" />],
    ["list", <ContextMenuList key="list" />],
    ["controlled", <Controlled key="controlled" />],
    ["links", <Links key="links" />],
    ["disabled submenu", <DisabledSub key="disabled-submenu" />],
    ["disabled", <Disabled key="disabled" />],
  ]
  return (
    <div className="flex flex-col gap-6">
      {variants.map(([name, node]) => (
        <section key={name} aria-label={name} data-variant={name} className="flex flex-col items-start gap-2">
          {node}
        </section>
      ))}
    </div>
  )
}
