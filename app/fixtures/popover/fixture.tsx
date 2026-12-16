"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import PopoverAlign from "@/components/examples/popover-align"
import PopoverRtl from "@/components/examples/popover-rtl"
import PopoverSide from "@/components/examples/popover-side"

/**
 * A button that counts its clicks (a click outside a popover still reaches it), the
 * examples the browser measures, a popover far taller than the screen, and one at
 * the bottom of the screen that has to flip.
 */
export function PopoverFixture() {
  const [clicks, setClicks] = React.useState(0)
  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col items-start gap-6">
      <div className="flex items-center gap-3">
        <Button variant="outline" onClick={() => setClicks((n) => n + 1)}>
          Elsewhere
        </Button>
        <output aria-label="Clicks elsewhere">{clicks}</output>
      </div>
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>Dimensions</PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Dimensions</PopoverTitle>
            <PopoverDescription>Set the size of the layer.</PopoverDescription>
          </PopoverHeader>
          <input aria-label="Width" defaultValue="100%" className="rounded-lg border px-3 py-1.5" />
          <PopoverClose render={<Button size="sm" />}>Done</PopoverClose>
        </PopoverContent>
      </Popover>
      <PopoverAlign />
      <PopoverSide />
      <PopoverRtl />
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>Long notes</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Long notes</PopoverTitle>
          {Array.from({ length: 40 }, (_, i) => (
            <p key={i}>Note {i + 1}: the layer keeps its size when the page changes.</p>
          ))}
        </PopoverContent>
      </Popover>
      <div className="mt-auto">
        <Popover>
          <PopoverTrigger render={<Button variant="outline" />}>At the bottom</PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>At the bottom</PopoverTitle>
            <p>No room below, so it opens above.</p>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}
