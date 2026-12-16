"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Popover, PopoverClose, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import CalendarDatePicker from "@/components/examples/calendar-date-picker"
import PopoverActions from "@/components/examples/popover-actions"
import PopoverAlign from "@/components/examples/popover-align"
import PopoverDemo from "@/components/examples/popover-demo"
import PopoverRtl from "@/components/examples/popover-rtl"
import PopoverSide from "@/components/examples/popover-side"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

function Modal() {
  return (
    <Popover modal>
      <PopoverTrigger render={<Button variant="outline" />}>Rename layer</PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Rename layer</PopoverTitle>
        <input aria-label="Layer name" defaultValue="Background" className="rounded-lg border px-3 py-1.5" />
        <PopoverClose render={<Button size="sm" />}>Save</PopoverClose>
      </PopoverContent>
    </Popover>
  )
}

function Disabled() {
  return (
    <Tooltip>
      <TooltipTrigger render={<PopoverTriggerDisabled />} />
      <TooltipContent>Only owners can share</TooltipContent>
    </Tooltip>
  )
}

function PopoverTriggerDisabled(props: React.ComponentProps<"button">) {
  return (
    <Popover>
      <PopoverTrigger {...props} render={<Button variant="outline" disabled />}>
        Share
      </PopoverTrigger>
      <PopoverContent aria-label="Share">…</PopoverContent>
    </Popover>
  )
}

function Labelled() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>Color</PopoverTrigger>
      <PopoverContent aria-label="Pick a color" className="w-auto">
        <div className="flex gap-2">
          {["Red", "Green", "Blue"].map((color) => (
            <PopoverClose key={color} render={<Button variant="secondary" size="sm" />}>
              {color}
            </PopoverClose>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function PopoverKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <PopoverDemo key="demo" />],
    ["actions", <PopoverActions key="actions" />],
    ["align", <PopoverAlign key="align" />],
    ["side", <PopoverSide key="side" />],
    ["rtl", <PopoverRtl key="rtl" />],
    ["date picker", <CalendarDatePicker key="date-picker" />],
    ["modal", <Modal key="modal" />],
    ["aria-label", <Labelled key="aria-label" />],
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
