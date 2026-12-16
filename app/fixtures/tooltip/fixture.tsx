"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

/**
 * A trigger at the very top of the page (no room above, so it flips), a long text,
 * a tooltip inside a Dialog, and one under DirectionProvider in RTL.
 */
export function TooltipFixture() {
  return (
    <div className="-mt-8 flex flex-col items-start gap-8">
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" />}>At the top</TooltipTrigger>
        <TooltipContent>No room above, so it opens below</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" />}>Long text</TooltipTrigger>
        <TooltipContent>
          Archived projects stay readable for everyone in the team, but nobody can edit them until an owner restores them.
        </TooltipContent>
      </Tooltip>
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>Open settings</DialogTrigger>
        <DialogContent>
          <DialogTitle>Settings</DialogTitle>
          <Tooltip>
            <TooltipTrigger render={<Button />}>Publish</TooltipTrigger>
            <TooltipContent>Only owners can publish</TooltipContent>
          </Tooltip>
        </DialogContent>
      </Dialog>
      <DirectionProvider direction="rtl">
        <div dir="rtl" lang="ar">
          <Tooltip>
            <TooltipTrigger render={<Button variant="outline" />}>البداية</TooltipTrigger>
            <TooltipContent side="inline-start">يظهر في البداية</TooltipContent>
          </Tooltip>
        </div>
      </DirectionProvider>
    </div>
  )
}
