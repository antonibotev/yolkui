"use client"

import * as React from "react"

import { Menubar, MenubarCheckboxItem, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarTrigger } from "@/components/ui/menubar"

/** Check items turn a setting on and off, and the menu stays open so several can change in one visit. */
export default function MenubarCheckbox() {
  const [bookmarks, setBookmarks] = React.useState(true)
  const [urls, setUrls] = React.useState(false)

  return (
    <Menubar aria-label="Browser">
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent className="w-56">
          <MenubarCheckboxItem checked={bookmarks} onCheckedChange={setBookmarks}>
            Show the bookmarks bar
          </MenubarCheckboxItem>
          <MenubarCheckboxItem checked={urls} onCheckedChange={setUrls}>
            Show full addresses
          </MenubarCheckboxItem>
          <MenubarSeparator />
          <MenubarItem inset>Reload</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>History</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Back</MenubarItem>
          <MenubarItem>Forward</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}
