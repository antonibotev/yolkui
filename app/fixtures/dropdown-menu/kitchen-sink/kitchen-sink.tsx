"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import DropdownMenuCheckboxes from "@/components/examples/dropdown-menu-checkboxes"
import DropdownMenuDemo from "@/components/examples/dropdown-menu-demo"
import DropdownMenuDisabled from "@/components/examples/dropdown-menu-disabled"
import DropdownMenuLinks from "@/components/examples/dropdown-menu-links"
import DropdownMenuToolbar from "@/components/examples/dropdown-menu-toolbar"

function Uncontrolled() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>Layout</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Panels</DropdownMenuLabel>
          <DropdownMenuCheckboxItem defaultChecked>Sidebar</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem>Minimap</DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup defaultValue="left">
          <DropdownMenuLabel>Sidebar side</DropdownMenuLabel>
          <DropdownMenuRadioItem value="left">Left</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="right">Right</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function Inset() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>Sort</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuCheckboxItem defaultChecked>Folders first</DropdownMenuCheckboxItem>
        <DropdownMenuItem inset>By name</DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger inset>By date</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>Created</DropdownMenuItem>
            <DropdownMenuItem>Modified</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub disabled>
          <DropdownMenuSubTrigger inset>By owner</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>Me</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function NonModal() {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger render={<Button variant="ghost" />}>Non-modal</DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>Pin</DropdownMenuItem>
        <DropdownMenuItem>Unpin</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function DisabledTrigger(props: React.ComponentProps<"button">) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger {...props} disabled render={<Button variant="outline" />}>
        Share
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Copy link</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function Disabled() {
  return (
    <Tooltip>
      <TooltipTrigger render={<DisabledTrigger />} />
      <TooltipContent>Only owners can share</TooltipContent>
    </Tooltip>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function DropdownMenuKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <DropdownMenuDemo key="demo" />],
    ["checkboxes", <DropdownMenuCheckboxes key="checkboxes" />],
    ["disabled items", <DropdownMenuDisabled key="disabled-items" />],
    ["links", <DropdownMenuLinks key="links" />],
    ["toolbar", <DropdownMenuToolbar key="toolbar" />],
    ["uncontrolled", <Uncontrolled key="uncontrolled" />],
    ["inset", <Inset key="inset" />],
    ["non-modal", <NonModal key="non-modal" />],
    ["disabled trigger", <Disabled key="disabled-trigger" />],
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
