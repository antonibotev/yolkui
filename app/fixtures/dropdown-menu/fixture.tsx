"use client"

import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import DropdownMenuDemo from "@/components/examples/dropdown-menu-demo"
import DropdownMenuToolbar from "@/components/examples/dropdown-menu-toolbar"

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

/**
 * A button that counts its clicks (to see whether a click outside reaches the page),
 * the demo and the toolbar the browser measures, a disabled trigger with its Tooltip,
 * an RTL menu with a submenu, a menu far taller than the screen, one in a Dialog, and
 * one at the bottom of the screen that has to flip.
 */
export function DropdownMenuFixture() {
  const [clicks, setClicks] = React.useState(0)
  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col items-start gap-6">
      <div className="flex items-center gap-3">
        <Button variant="outline" onClick={() => setClicks((n) => n + 1)}>
          Elsewhere
        </Button>
        <output aria-label="Clicks elsewhere">{clicks}</output>
      </div>
      <DropdownMenuDemo />
      <div className="flex w-full justify-end">
        <DropdownMenuToolbar />
      </div>
      <Tooltip>
        <TooltipTrigger render={<DisabledTrigger />} />
        <TooltipContent>Only owners can share</TooltipContent>
      </Tooltip>
      <DirectionProvider direction="rtl">
        <div dir="rtl" lang="ar" className="w-full">
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>خيارات</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>إعادة التسمية</DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>نقل إلى</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem>الوارد</DropdownMenuItem>
                  <DropdownMenuItem>الأرشيف</DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </DirectionProvider>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}>Long menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          {Array.from({ length: 60 }, (_, i) => (
            <DropdownMenuItem key={i}>Project {i + 1}</DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>Edit project</DialogTrigger>
        <DialogContent>
          <DialogTitle>Edit project</DialogTitle>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>Status</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Active</DropdownMenuItem>
              <DropdownMenuItem>Paused</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </DialogContent>
      </Dialog>
      <div className="mt-auto">
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" />}>At the bottom</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Rename</DropdownMenuItem>
            <DropdownMenuItem>Duplicate</DropdownMenuItem>
            <DropdownMenuItem>Archive</DropdownMenuItem>
            <DropdownMenuItem>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
