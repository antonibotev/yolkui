"use client"

import * as React from "react"

import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarLinkItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/components/ui/menubar"

/** Three menus: File with a shortcut and a submenu, Edit (disabled on request), View with a link. */
export function EditorBar({
  name,
  disabledEdit = false,
  onRun,
  ...props
}: { name: string; disabledEdit?: boolean; onRun?: (item: string) => void } & Omit<React.ComponentProps<typeof Menubar>, "children">) {
  return (
    <Menubar aria-label={name} {...props}>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem onClick={() => onRun?.("New tab")}>
            New tab <MenubarShortcut>⌘T</MenubarShortcut>
          </MenubarItem>
          <MenubarSub>
            <MenubarSubTrigger>Share</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem onClick={() => onRun?.("Email a link")}>Email a link</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
          <MenubarSeparator />
          <MenubarItem onClick={() => onRun?.("Print")}>Print</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger disabled={disabledEdit}>Edit</MenubarTrigger>
        <MenubarContent>
          <MenubarItem onClick={() => onRun?.("Undo")}>Undo</MenubarItem>
          <MenubarItem onClick={() => onRun?.("Redo")}>Redo</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenubarItem onClick={() => onRun?.("Zoom in")}>Zoom in</MenubarItem>
          <MenubarLinkItem href="#help">Help page</MenubarLinkItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}

/** More menus than a phone is wide. */
export function WideBar({ name }: { name: string }) {
  return (
    <Menubar aria-label={name}>
      {["File", "Edit", "View", "Insert", "Format", "Tools", "Window", "Help"].map((menu) => (
        <MenubarMenu key={menu}>
          <MenubarTrigger>{menu}</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>{menu} one</MenubarItem>
            <MenubarItem>{menu} two</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      ))}
    </Menubar>
  )
}
