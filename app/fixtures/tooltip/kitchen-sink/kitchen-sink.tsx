"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import TooltipDemo from "@/components/examples/tooltip-demo"
import TooltipDisabled from "@/components/examples/tooltip-disabled"
import TooltipSides from "@/components/examples/tooltip-sides"

function Shortcut() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="outline" aria-keyshortcuts="Meta+S" />}>Save</TooltipTrigger>
      <TooltipContent shortcut="⌘S">Save the draft</TooltipContent>
    </Tooltip>
  )
}

function Slow() {
  return (
    <TooltipProvider delay={300}>
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" />}>Slow</TooltipTrigger>
        <TooltipContent>Opens after 300ms</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

function Long() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="outline" />}>Archived</TooltipTrigger>
      <TooltipContent side="bottom">Archived projects stay readable, but nobody can edit them until an owner restores them.</TooltipContent>
    </Tooltip>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function TooltipKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <TooltipDemo key="demo" />],
    ["sides", <TooltipSides key="sides" />],
    ["disabled", <TooltipDisabled key="disabled" />],
    ["shortcut", <Shortcut key="shortcut" />],
    ["delay", <Slow key="delay" />],
    ["long", <Long key="long" />],
  ]
  return (
    <div className="flex flex-col gap-10 pt-10">
      {variants.map(([name, node]) => (
        <section key={name} aria-label={name} data-variant={name} className="flex flex-col items-start gap-2">
          {node}
        </section>
      ))}
    </div>
  )
}
