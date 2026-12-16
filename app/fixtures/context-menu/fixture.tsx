"use client"

import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"

import { Button } from "@/components/ui/button"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import ContextMenuDemo from "@/components/examples/context-menu-demo"
import ContextMenuList from "@/components/examples/context-menu-list"

const area = "flex h-24 w-full items-center justify-center rounded-xl border border-dashed border-border text-body-sm text-muted-foreground"

/**
 * A button that counts its clicks (to see whether a click outside reaches the page),
 * the docs examples the browser measures, an RTL area with a submenu, a menu far taller
 * than the screen, one in a Dialog, and an area in the bottom corner where the menu
 * has to flip.
 */
export function ContextMenuFixture() {
  const [clicks, setClicks] = React.useState(0)
  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col items-start gap-6">
      <div className="flex items-center gap-3">
        <Button variant="outline" onClick={() => setClicks((n) => n + 1)}>
          Elsewhere
        </Button>
        <output aria-label="Clicks elsewhere">{clicks}</output>
      </div>
      <ContextMenuDemo />
      <ContextMenuList />
      <DirectionProvider direction="rtl">
        <div dir="rtl" lang="ar" className="w-full">
          <ContextMenu>
            <ContextMenuTrigger tabIndex={0} className={area}>
              انقر بزر الفأرة الأيمن هنا
            </ContextMenuTrigger>
            <ContextMenuContent aria-label="ملف">
              <ContextMenuItem>إعادة التسمية</ContextMenuItem>
              <ContextMenuSub>
                <ContextMenuSubTrigger>نقل إلى</ContextMenuSubTrigger>
                <ContextMenuSubContent>
                  <ContextMenuItem>الوارد</ContextMenuItem>
                  <ContextMenuItem>الأرشيف</ContextMenuItem>
                </ContextMenuSubContent>
              </ContextMenuSub>
            </ContextMenuContent>
          </ContextMenu>
        </div>
      </DirectionProvider>
      <ContextMenu>
        <ContextMenuTrigger tabIndex={0} className={area}>
          Long menu
        </ContextMenuTrigger>
        <ContextMenuContent aria-label="Projects">
          {Array.from({ length: 60 }, (_, i) => (
            <ContextMenuItem key={i}>Project {i + 1}</ContextMenuItem>
          ))}
        </ContextMenuContent>
      </ContextMenu>
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>Edit project</DialogTrigger>
        <DialogContent>
          <DialogTitle>Edit project</DialogTitle>
          <ContextMenu>
            <ContextMenuTrigger tabIndex={0} className={area}>
              Cover image
            </ContextMenuTrigger>
            <ContextMenuContent aria-label="Cover image">
              <ContextMenuItem>Replace</ContextMenuItem>
              <ContextMenuItem>Remove</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        </DialogContent>
      </Dialog>
      <div className="mt-auto flex w-full justify-end">
        <ContextMenu>
          <ContextMenuTrigger tabIndex={0} className={`${area} w-40`}>
            In the corner
          </ContextMenuTrigger>
          <ContextMenuContent aria-label="Corner">
            <ContextMenuItem>Rename</ContextMenuItem>
            <ContextMenuItem>Duplicate</ContextMenuItem>
            <ContextMenuItem>Archive</ContextMenuItem>
            <ContextMenuItem>Delete</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </div>
    </div>
  )
}
